import { createFileRoute } from "@tanstack/react-router";
import type Stripe from "stripe";
import { stripe, stripeConfigured, STRIPE_WEBHOOK_SECRET } from "@/lib/stripe.server";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabase-admin.server";
import { sendDonationReceipt } from "@/lib/emails.server";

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

  // Donation insert hardening
  if (!campaign_id || amount <= 0) {
    console.warn("[stripe webhook] rejected malformed session metadata", { id: s.id, md });
    return;
  }
  const { data: campaign } = await supabaseAdmin
    .from("campaigns").select("id,title,organizer_id").eq("id", campaign_id).maybeSingle();
  if (!campaign) {
    console.warn("[stripe webhook] unknown campaign_id in session", { id: s.id, campaign_id });
    return;
  }

  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("donations")
    .select("id,payment_status")
    .eq("stripe_checkout_session_id", s.id)
    .maybeSingle();
  if (lookupError) throw new Error(`Donation lookup failed: ${lookupError.message}`);
  if (existing?.payment_status === "succeeded") return;

  const piId = typeof s.payment_intent === "string" ? s.payment_intent : null;
  const isPaid = s.payment_status === "paid";
  const fees = isPaid ? await fetchStripeFee(piId) : null;
  const receipt = isPaid ? await nextReceiptNumber() : null;

  const { data: inserted, error } = await supabaseAdmin.from("donations").upsert({
    campaign_id,
    donor_name: md.donor_name ?? "Anonymous",
    donor_email: md.donor_email ?? s.customer_email ?? null,
    donor_user_id: md.donor_user_id || null,
    anonymous: md.anonymous === "1",
    amount,
    platform_tip: tip,
    message: md.message ?? null,
    payment_status: isPaid ? "succeeded" : "pending",
    stripe_payment_intent_id: piId,
    stripe_checkout_session_id: s.id,
    stripe_fee: fees?.fee ?? 0,
    net_amount: fees ? fees.net : isPaid ? amount + tip : 0,
    receipt_number: receipt,
  }, { onConflict: "stripe_checkout_session_id" }).select("id,donor_email,donor_name,receipt_number,amount,platform_tip").maybeSingle();

  if (error) {
    throw new Error(`Donation upsert failed: ${error.message}`);
  }
  if (isPaid && inserted?.donor_email) {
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
  const fees = await fetchStripeFee(pi.id);
  const receipt = await nextReceiptNumber();
  await supabaseAdmin.from("donations").update({
    payment_status: "succeeded",
    ...(fees ? { stripe_fee: fees.fee, net_amount: fees.net } : {}),
    ...(receipt ? { receipt_number: receipt } : {}),
  }).eq("stripe_payment_intent_id", pi.id).is("receipt_number", null);
  // Also flip status without overwriting an existing receipt
  await supabaseAdmin.from("donations").update({ payment_status: "succeeded" })
    .eq("stripe_payment_intent_id", pi.id);
}

async function handlePaymentFailed(pi: Stripe.PaymentIntent) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("donations").update({ payment_status: "failed" })
    .eq("stripe_payment_intent_id", pi.id);
  // Look up donation campaign for fraud event
  const { data: d } = await supabaseAdmin.from("donations")
    .select("campaign_id,id,donor_email").eq("stripe_payment_intent_id", pi.id).maybeSingle();
  if (d) {
    const { recordFraudEventInternal, openRiskReviewIfNeeded } = await import("@/lib/fraud.server");
    await recordFraudEventInternal({
      campaign_id: d.campaign_id, donation_id: d.id,
      event_type: "payment.failed", score: 25,
      metadata: { pi: pi.id, last_error: pi.last_payment_error?.code, email: d.donor_email },
    });
    // Repeated payment failures on same campaign → risk review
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
  const fullyRefunded = charge.refunded === true || charge.amount_refunded >= charge.amount;
  // Stripe sends charge.refunded on partial refunds too. Do not zero out an
  // entire donation after a partial refund; instead freeze payout reconciliation.
  const change = fullyRefunded
    ? { payment_status: "refunded", refund_status: "processed", refunded_at: new Date().toISOString() }
    : { refund_status: "partial" };
  const { error: refundUpdateError } = await supabaseAdmin.from("donations").update(change)
    .eq("stripe_payment_intent_id", piId);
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
