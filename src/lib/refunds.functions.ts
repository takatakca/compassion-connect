import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { getAuthedUser, requireAdmin } from "./auth.server";
import { stripe } from "./stripe.server";

export const requestRefund = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      donation_id: z.string().uuid(),
      reason: z.string().trim().min(1).max(2000),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ok: false as const, error: "Unauthorized" };
    const { data: d } = await supabaseAdmin.from("donations")
      .select("id,campaign_id,donor_user_id,payment_status").eq("id", data.donation_id).maybeSingle();
    if (!d) return { ok: false as const, error: "Donation not found" };
    if (!d.donor_user_id || d.donor_user_id !== user.id) {
      return { ok: false as const, error: "Only the donating account can request a refund. For guest donations, contact support." };
    }
    if (d.payment_status !== "succeeded") {
      return { ok: false as const, error: "Refunds can only be requested for a completed donation." };
    }
    const { data: existing } = await supabaseAdmin.from("refund_requests")
      .select("id,status").eq("donation_id", data.donation_id)
      .in("status", ["pending", "approved"]).maybeSingle();
    if (existing) return { ok: false as const, error: "A refund request is already open for this donation" };
    const { error } = await supabaseAdmin.from("refund_requests").insert({
      donation_id: data.donation_id,
      campaign_id: d.campaign_id,
      requested_by: user.id,
      reason: data.reason,
      status: "pending",
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const adminCreateRefundRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      donation_id: z.string().uuid(),
      reason: z.string().trim().min(1).max(2000),
      admin_notes: z.string().trim().max(2000).optional().default(""),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Server not configured" };
    const { data: d } = await supabaseAdmin.from("donations")
      .select("id,campaign_id,payment_status").eq("id", data.donation_id).maybeSingle();
    if (!d) return { ok: false as const, error: "Donation not found" };
    if (d.payment_status !== "succeeded") return { ok: false as const, error: "Only completed donations can be refunded" };
    const { data: existing } = await supabaseAdmin.from("refund_requests")
      .select("id,status").eq("donation_id", data.donation_id)
      .in("status", ["pending", "approved"]).maybeSingle();
    if (existing) return { ok: false as const, error: "A refund request is already open for this donation" };
    const { data: row, error } = await supabaseAdmin.from("refund_requests").insert({
      donation_id: data.donation_id,
      campaign_id: d.campaign_id,
      requested_by: guard.user.id,
      reason: data.reason,
      admin_notes: data.admin_notes,
      status: "pending",
    }).select("id").single();
    if (error) return { ok: false as const, error: error.message };
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "refund.create",
      target_type: "donation", target_id: data.donation_id, metadata: { refund_request_id: row.id },
    });
    return { ok: true as const, id: row.id };
  });

export const getRefundStatusesForDonations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ donation_ids: z.array(z.string().uuid()).max(500) }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { map: {} as Record<string, { status: string; id: string }> };
    if (!supabaseAdmin || data.donation_ids.length === 0) return { map: {} as Record<string, { status: string; id: string }> };
    const { data: rows } = await supabaseAdmin.from("refund_requests")
      .select("id,donation_id,status,created_at").in("donation_id", data.donation_ids)
      .order("created_at", { ascending: false });
    const map: Record<string, { status: string; id: string }> = {};
    for (const r of rows ?? []) {
      if (!map[r.donation_id]) map[r.donation_id] = { id: r.id, status: r.status };
    }
    return { map };
  });

export const listRefundRequests = createServerFn({ method: "POST" }).handler(async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { rows: [] as any[], error: guard.error };
  if (!supabaseAdmin) return { rows: [] as any[] };
  const { data } = await supabaseAdmin.from("refund_requests")
    .select("*").order("created_at", { ascending: false }).limit(500);
  return { rows: data ?? [] };
});

export const updateRefundRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "approved", "rejected", "processed"]),
      admin_notes: z.string().max(2000).optional().default(""),
      stripe_refund_id: z.string().max(200).optional().default(""),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { data: request, error: requestError } = await supabaseAdmin.from("refund_requests")
      .select("id,donation_id,status").eq("id", data.id).maybeSingle();
    if (requestError || !request) return { ok: false as const, error: "Refund request not found" };
    if (request.status === "processed" && data.status !== "processed") {
      return { ok: false as const, error: "A processed refund cannot be reopened" };
    }
    if (request.status === "rejected" && data.status === "processed") {
      return { ok: false as const, error: "A rejected refund cannot be processed without a new review" };
    }

    if (data.status === "processed") {
      if (!stripe) return { ok: false as const, error: "Stripe is not configured" };
      if (!/^re_[a-zA-Z0-9]+$/.test(data.stripe_refund_id))
        return { ok: false as const, error: "A valid Stripe refund ID is required" };
      const { data: donation } = await supabaseAdmin.from("donations")
        .select("id,amount,platform_tip,stripe_payment_intent_id,payment_status")
        .eq("id", request.donation_id).maybeSingle();
      if (!donation?.stripe_payment_intent_id)
        return { ok: false as const, error: "Donation has no verified Stripe payment" };
      try {
        const providerRefund = await stripe.refunds.retrieve(data.stripe_refund_id);
        const intentId = typeof providerRefund.payment_intent === "string"
          ? providerRefund.payment_intent : providerRefund.payment_intent?.id;
        const chargedCents = Math.round((Number(donation.amount) + Number(donation.platform_tip ?? 0)) * 100);
        if (providerRefund.status !== "succeeded" || intentId !== donation.stripe_payment_intent_id
            || providerRefund.amount < chargedCents) {
          return { ok: false as const, error: "Stripe has not confirmed a full refund for this donation" };
        }
      } catch {
        return { ok: false as const, error: "Stripe refund could not be verified" };
      }
      const { error: donationError } = await supabaseAdmin.from("donations").update({
        payment_status: "refunded", refund_status: "processed", refunded_at: new Date().toISOString(),
      }).eq("id", request.donation_id);
      if (donationError) return { ok: false as const, error: "Unable to record verified refund" };
    }

    const { error } = await supabaseAdmin.from("refund_requests").update({
      status: data.status, admin_notes: data.admin_notes,
      stripe_refund_id: data.stripe_refund_id || null,
      updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: "Unable to update refund request" };
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "refund.update",
      target_type: "refund_request", target_id: data.id, metadata: { status: data.status },
    });
    return { ok: true as const };
  });
