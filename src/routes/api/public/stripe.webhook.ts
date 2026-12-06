import { createFileRoute } from "@tanstack/react-router";
import type Stripe from "stripe";
import { stripe, stripeConfigured, STRIPE_WEBHOOK_SECRET } from "@/lib/stripe.server";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabase-admin.server";
import { sendDonationReceipt } from "@/lib/emails.server";
import { acceptEventLivemode } from "@/lib/stripe-mode";
import { classifyRefund, canSetPaid, canSetFailed, checkoutAmountMatches } from "@/lib/payment-state";

const HANDLED_EVENTS = new Set([
  "checkout.session.completed",
  "payment_intent.succeeded",
  "payment_intent.payment_failed",
  "charge.refunded",
]);

async function logEvent(type: string, refId: string | null, amount: number | null, metadata: unknown) {
  if (!supabaseAdmin) return;
  // upsert keyed by reference_id so duplicate webhook deliveries don't double-insert
  const { error } = await supabaseAdmin.from("transaction_logs").upsert(
    { type, reference_id: refId, amount, metadata: metadata as any },
    { onConflict: "reference_id" }
  );
  if (error) throw new Error(`Stripe event logging failed: ${error.message}`);
}

async function nextReceiptNumber(): Promise<string | null> {
  if (!supabaseAdmin) return null;
  const { data, error } = await supabaseAdmin.rpc("next_receipt_number");
  if (error) {
    console.error("[stripe webhook] next_receipt_number rpc failed:", error.message);
    return null;
  }
  return (data as unknown as string) ?? null;
}

async function fetchStripeFee(paymentIntentId: string | null): Promise<{ fee: number; net: number } | null> {
  if (!stripe || !paymentIntentId) return null;
  try {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId, { expand: ["latest_charge.balance_transaction"] });
    const charge = pi.latest_charge as Stripe.Charge | null;
    const bt = (charge?.balance_transaction ?? null) as Stripe.BalanceTransaction | null;
    if (!bt) return null;
    return { fee: (bt.fee ?? 0) / 100, net: (bt.net ?? 0) / 100 };
  } catch (e) {
    console.error("[stripe webhook] fee lookup failed:", (e as Error).message);
    return null;
  }
}

async function handleCheckoutCompleted(s: Stripe.Checkout.Session) {
  if (!supabaseAdmin) return;
  const md = s.metadata ?? {};
  const campaign_id = md.campaign_id;
  const amount = Number(md.amount ?? 0);
  const tip = Number(md.platform_tip ?? 0);

  // The signed event is authentic, but the financial ledger must still use
  // the exact CAD amount Stripe collected, never metadata alone.
  if (!campaign_id || !checkoutAmountMatches(amount, tip, s.currency, s.amount_total)) {
    console.error("[stripe webhook] invalid checkout currency or total", { session_id: s.id });
    throw new Error("Checkout total does not match Stripe's CAD charge");
  }
  const { data: campaign } = await supabaseAdmin
    .from("campaigns").select("id,title,organizer_id").eq("id", campaign_id).maybeSingle();
  if (!campaign) {
    console.warn("[stripe webhook] unknown campaign_id in session", { id: s.id, campaign_id });
    return;
  }

  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("donations")
    .select("id,payment_status,refund_status,receipt_number")
    .eq("stripe_checkout_session_id", s.id)
    .maybeSingle();
  if (lookupError) throw new Error(`Donation lookup failed: ${lookupError.message}`);
  // Never replay a checkout snapshot over a payment that has since succeeded
  // or been refunded. Refund webhook delivery can precede this callback.
  if (existing && !canSetPaid(existing.payment_status, existing.refund_status)) return;

  const piId = typeof s.payment_intent === "string" ? s.payment_intent : null;
  // Stripe delivery order is not guaranteed; a payment_intent.succeeded can
  // arrive before checkout.session.completed. Reconcile with Stripe itself.
  const intent = piId && stripe ? await stripe.paymentIntents.retrieve(piId, { expand: ["latest_charge"] }) : null;
  if (intent && (intent.currency.toLowerCase() !== "cad" || intent.amount !== s.amount_total)) {
    throw new Error("Stripe payment intent does not match the checkout amount");
  }
  const isPaid = s.payment_status === "paid" || intent?.status === "succeeded";
  const lastCharge = intent?.latest_charge && typeof intent.latest_charge !== "string"
    ? intent.latest_charge : null;
  const refundState = lastCharge
    ? classifyRefund(lastCharge.amount_refunded, lastCharge.amount)
    : "none";
  const fees = isPaid ? await fetchStripeFee(piId) : null;
  const receipt = isPaid && refundState !== "full" ? await nextReceiptNumber() : null;

  const donationRecord = {
    campaign_id,
    donor_name: md.donor_name ?? "Anonymous",
    donor_email: md.donor_email ?? s.customer_email ?? null,
    donor_user_id: md.donor_user_id || null,
    anonymous: md.anonymous === "1",
    amount,
    platform_tip: tip,
    message: md.message ?? null,
    payment_status: refundState === "full" ? "refunded" : isPaid ? "succeeded" : "pending",
    refund_status: refundState === "partial" ? "partial" : refundState === "full" ? "processed" : null,
    ...(refundState === "full" ? { refunded_at: new Date().toISOString() } : {}),
    stripe_payment_intent_id: piId,
    stripe_checkout_session_id: s.id,
    stripe_fee: fees?.fee ?? 0,
    net_amount: fees ? fees.net : isPaid ? amount + tip : 0,
    receipt_number: receipt,
  };

  // Never UPSERT a previously observed donation: a concurrent charge.refunded
  // may have already changed its state between our SELECT and this write.
  // A conditional UPDATE preserves that refund; an INSERT relies on the unique
  // session constraint. If it loses a race, Stripe retries the signed event.
  const columns = "id,donor_email,donor_name,receipt_number,amount,platform_tip";
  const result = existing
    ? await supabaseAdmin.from("donations").update(donationRecord)
        .eq("id", existing.id).in("payment_status", ["pending", "failed"])
        .is("refund_status", null).select(columns).maybeSingle()
    : await supabaseAdmin.from("donations").insert(donationRecord)
        .select(columns).maybeSingle();
  if (result.error) throw new Error("Unable to reconcile checkout donation; retry the signed event");
  const inserted = result.data;
  // Another handler settled or refunded this donation first. This event is
  // safely consumed without changing that more recent state.
  if (!inserted) return;
  if (isPaid && refundState !== "full" && inserted?.donor_email) {
    await sendDonationReceipt({
      to: inserted.donor_email,
      donor_name: inserted.donor_name ?? "Donor",
      amount: Number(inserted.amount),
      platform_tip: Number(inserted.platform_tip ?? 0),
      campaign_title: campaign.title,
      receipt_number: inserted.receipt_number ?? "",
      donation_id: inserted.id,
    });
  }
}

async function handlePaymentSucceeded(pi: Stripe.PaymentIntent) {
  if (!supabaseAdmin) return;
  const { data: donation, error: lookupError } = await supabaseAdmin.from("donations")
    .select("id,payment_status,refund_status,receipt_number,donor_email,donor_name,amount,platform_tip,campaign_id")
    .eq("stripe_payment_intent_id", pi.id).maybeSingle();
  if (lookupError) throw new Error("Could not look up payment donation");
  // No donation yet? Checkout handler will reconcile from Stripe when it arrives.
  if (!donation || !canSetPaid(donation.payment_status, donation.refund_status)) return;

  // Stripe delivery is unordered: the current charge may already be partially
  // or fully refunded even though this signed event says "succeeded".
  if (!stripe) throw new Error("Stripe unavailable for payment reconciliation");
  const live = await stripe.paymentIntents.retrieve(pi.id, { expand: ["latest_charge"] });
  if (live.status !== "succeeded" ||
      !checkoutAmountMatches(Number(donation.amount), Number(donation.platform_tip ?? 0), live.currency, live.amount_received)) {
    throw new Error("PaymentIntent settlement does not match the recorded CAD donation");
  }
  const charge = live.latest_charge && typeof live.latest_charge !== "string"
    ? live.latest_charge : null;
  if (!charge) throw new Error("Stripe charge unavailable for refund reconciliation");
  const refundState = classifyRefund(charge.amount_refunded, charge.amount);
  const fees = refundState === "full" ? null : await fetchStripeFee(pi.id);
  const receipt = refundState === "full" ? null : donation.receipt_number ?? await nextReceiptNumber();
  const { data: updated, error } = await supabaseAdmin.from("donations").update({
    payment_status: refundState === "full" ? "refunded" : "succeeded",
    ...(refundState === "full" ? { refund_status: "processed", refunded_at: new Date().toISOString() } : {}),
    ...(refundState === "partial" ? { refund_status: "partial" } : {}),
    ...(fees ? { stripe_fee: fees.fee, net_amount: fees.net } : {}),
    ...(receipt ? { receipt_number: receipt } : {}),
  }).eq("id", donation.id).in("payment_status", ["pending", "failed"])
    .is("refund_status", null).select("id").maybeSingle();
  if (error) throw new Error("Unable to reconcile successful payment");
  // For asynchronous events, Checkout may already have inserted a pending row.
  // Confirm the donor then, too, using the same idempotency key as Checkout.
  if (updated && refundState !== "full" && donation.donor_email) {
    const { data: campaign } = await supabaseAdmin.from("campaigns")
      .select("title").eq("id", donation.campaign_id).maybeSingle();
    await sendDonationReceipt({
      to: donation.donor_email,
      donor_name: donation.donor_name || "Donor",
      amount: Number(donation.amount),
      platform_tip: Number(donation.platform_tip ?? 0),
      campaign_title: campaign?.title ?? "REVERS CANADA fundraiser",
      receipt_number: receipt ?? "",
      donation_id: donation.id,
    });
  }
}

async function handlePaymentFailed(pi: Stripe.PaymentIntent) {
  if (!supabaseAdmin) return;
  // Old failure events must not downgrade successful or refunded payments.
  const { error } = await supabaseAdmin.from("donations").update({ payment_status: "failed" })
    .eq("stripe_payment_intent_id", pi.id).in("payment_status", ["pending", "failed"]);
  if (error) throw new Error("Unable to record failed payment");
  const { data: d } = await supabaseAdmin.from("donations")
    .select("campaign_id,id,donor_email,payment_status")
    .eq("stripe_payment_intent_id", pi.id).maybeSingle();
  if (d && canSetFailed(d.payment_status)) {
    const { recordFraudEventInternal, openRiskReviewIfNeeded } = await import("@/lib/fraud.server");
    await recordFraudEventInternal({
      campaign_id: d.campaign_id, donation_id: d.id,
      event_type: "payment.failed", score: 25,
      metadata: { pi: pi.id, last_error: pi.last_payment_error?.code },
    });
    const since = new Date(Date.now() - 3600 * 1000).toISOString();
    const { count } = await supabaseAdmin.from("donations")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", d.campaign_id).eq("payment_status", "failed").gte("created_at", since);
    if ((count ?? 0) >= 5) {
      await openRiskReviewIfNeeded({
        target_type: "campaign", target_id: d.campaign_id,
        risk_score: 70, reason: `Payment failure storm (${count} failures in last hour)`,
      });
    }
  }
}

async function handleRefund(charge: Stripe.Charge) {
  if (!supabaseAdmin) return;
  const piId = typeof charge.payment_intent === "string" ? charge.payment_intent : null;
  if (!piId) return;
  const state = classifyRefund(charge.amount_refunded, charge.amount);
  // Stripe emits charge.refunded for partial and full refunds. Never allow an
  // older partial event to change a donation already fully refunded.
  if (state === "none") return;
  const fullyRefunded = state === "full";
  const change = fullyRefunded
    ? { payment_status: "refunded", refund_status: "processed", refunded_at: new Date().toISOString() }
    // A charge can be partly refunded before payment_intent.succeeded is
    // delivered. A refunded charge is proof the original payment settled:
    // do not strand the donation in "pending" and omit it from accounting.
    : { payment_status: "succeeded", refund_status: "partial" };
  let update = supabaseAdmin.from("donations").update(change)
    .eq("stripe_payment_intent_id", piId);
  if (!fullyRefunded) update = update.neq("payment_status", "refunded");
  const { error: refundUpdateError } = await update;
  if (refundUpdateError) throw new Error("Unable to reconcile Stripe refund");
  const { data: d } = await supabaseAdmin.from("donations")
    .select("campaign_id,id,amount").eq("stripe_payment_intent_id", piId).maybeSingle();
  if (d) {
    const { recordFraudEventInternal } = await import("@/lib/fraud.server");
    await recordFraudEventInternal({
      campaign_id: d.campaign_id, donation_id: d.id,
      event_type: fullyRefunded ? "charge.refunded" : "charge.partially_refunded", score: 20,
      metadata: { amount: d.amount, stripe_charge: charge.id, refunded_cents: charge.amount_refunded, charged_cents: charge.amount },
    });
  }
  // Trigger recalc happens automatically via donations_recalc trigger.
}

export const Route = createFileRoute("/api/public/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!stripeConfigured || !stripe) return new Response("Stripe not configured", { status: 503 });
        if (!supabaseAdminConfigured || !supabaseAdmin) return new Response("DB not configured", { status: 503 });
        // Never accept unsigned Stripe events, including on production misconfiguration.
        if (!STRIPE_WEBHOOK_SECRET) return new Response("Webhook verification not configured", { status: 503 });

        const sig = request.headers.get("stripe-signature");
        const body = await request.text();
        let event: Stripe.Event;
        try {
          event = stripe.webhooks.constructEvent(body, sig ?? "", STRIPE_WEBHOOK_SECRET);
        } catch (e) {
          console.error("[stripe webhook] bad signature:", (e as Error).message);
          return new Response("Invalid webhook signature", { status: 400 });
        }

        console.log("[stripe webhook] event:", event.type, event.id);

        // LIVE only: never record a test-mode event as a real donation in production.
        if (!acceptEventLivemode(event.livemode, process.env.NODE_ENV)) {
          await logEvent(`ignored:testmode:${event.type}`, event.id, null, { reason: "livemode=false" });
          return new Response("ok (ignored test-mode event)");
        }

        // Whitelist
        if (!HANDLED_EVENTS.has(event.type)) {
          await logEvent(`ignored:${event.type}`, event.id, null, { reason: "not whitelisted" });
          return new Response("ok (ignored)");
        }

        // Idempotency: skip if we've already processed this event id
        const { data: dup } = await supabaseAdmin
          .from("transaction_logs").select("id").eq("reference_id", event.id).maybeSingle();
        if (dup) return new Response("ok (duplicate)");

        try {
          if (event.type === "checkout.session.completed") {
            await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
          } else if (event.type === "payment_intent.succeeded") {
            await handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
          } else if (event.type === "payment_intent.payment_failed") {
            await handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
          } else if (event.type === "charge.refunded") {
            await handleRefund(event.data.object as Stripe.Charge);
          }
          await logEvent(event.type, event.id, null, { object_id: "id" in event.data.object ? event.data.object.id : null, created: event.created });
          return new Response("ok");
        } catch (e) {
          const msg = (e as Error).message;
          console.error(`[stripe webhook] handler error for ${event.type}:`, msg);
          // Do not mark the event id processed after a failure: Stripe must retry.
          return new Response("Webhook processing failed", { status: 500 });
        }
      },
    },
  },
});
