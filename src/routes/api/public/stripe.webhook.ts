import { createFileRoute } from "@tanstack/react-router";
import type Stripe from "stripe";
import { stripe, stripeConfigured, STRIPE_WEBHOOK_SECRET } from "@/lib/stripe.server";
import { supabaseAdmin, supabaseAdminConfigured } from "@/lib/supabase-admin.server";

async function logEvent(type: string, refId: string | null, amount: number | null, metadata: unknown) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("transaction_logs").insert({
    type, reference_id: refId, amount, metadata: metadata as any,
  });
}

export const Route = createFileRoute("/api/public/stripe/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!stripeConfigured || !stripe) return new Response("Stripe not configured", { status: 503 });
        if (!supabaseAdminConfigured || !supabaseAdmin) return new Response("DB not configured", { status: 503 });

        const sig = request.headers.get("stripe-signature");
        const body = await request.text();
        let event: Stripe.Event;
        try {
          event = STRIPE_WEBHOOK_SECRET
            ? stripe.webhooks.constructEvent(body, sig ?? "", STRIPE_WEBHOOK_SECRET)
            : (JSON.parse(body) as Stripe.Event);
        } catch (e) {
          return new Response(`Bad signature: ${(e as Error).message}`, { status: 400 });
        }

        // Idempotency: skip if we've already processed this event id
        const { data: dup } = await supabaseAdmin
          .from("transaction_logs").select("id").eq("reference_id", event.id).maybeSingle();
        if (dup) return new Response("ok (duplicate)");

        try {
          if (event.type === "checkout.session.completed") {
            const s = event.data.object as Stripe.Checkout.Session;
            const md = s.metadata ?? {};
            const amount = Number(md.amount ?? 0);
            const tip = Number(md.platform_tip ?? 0);
            // Insert donation record (unique on stripe_checkout_session_id prevents duplicates)
            await supabaseAdmin.from("donations").upsert({
              campaign_id: md.campaign_id,
              donor_name: md.donor_name ?? "Anonymous",
              donor_email: md.donor_email ?? s.customer_email ?? null,
              anonymous: md.anonymous === "1",
              amount,
              platform_tip: tip,
              message: md.message ?? null,
              payment_status: s.payment_status === "paid" ? "succeeded" : "pending",
              stripe_payment_intent_id: typeof s.payment_intent === "string" ? s.payment_intent : null,
              stripe_checkout_session_id: s.id,
            }, { onConflict: "stripe_checkout_session_id" });
          } else if (event.type === "payment_intent.succeeded") {
            const pi = event.data.object as Stripe.PaymentIntent;
            await supabaseAdmin.from("donations").update({ payment_status: "succeeded" })
              .eq("stripe_payment_intent_id", pi.id);
          } else if (event.type === "payment_intent.payment_failed") {
            const pi = event.data.object as Stripe.PaymentIntent;
            await supabaseAdmin.from("donations").update({ payment_status: "failed" })
              .eq("stripe_payment_intent_id", pi.id);
          } else if (event.type === "charge.refunded") {
            const charge = event.data.object as Stripe.Charge;
            const piId = typeof charge.payment_intent === "string" ? charge.payment_intent : null;
            if (piId) {
              await supabaseAdmin.from("donations").update({ payment_status: "refunded" })
                .eq("stripe_payment_intent_id", piId);
            }
          }
          await logEvent(event.type, event.id, null, event.data.object);
          return new Response("ok");
        } catch (e) {
          await logEvent(`error:${event.type}`, event.id, null, { error: (e as Error).message });
          return new Response((e as Error).message, { status: 500 });
        }
      },
    },
  },
});
