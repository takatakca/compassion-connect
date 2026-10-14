import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { getAuthedUser, requireAdmin } from "./auth.server";
import { isCadCents } from "./payment-state";
import {
  recordFraudEventInternal, scoreWithdrawal,
  hasOpenHighRisk, hasOpenRefund, hasUnresolvedSevereReports,
  checkRateLimit, notifyUser,
} from "./fraud.server";

const RequestInput = z.object({
  campaign_id: z.string().uuid(),
  organizer_id: z.string().uuid(),
  amount: z.number().finite().min(10).max(1000000).refine(isCadCents, "Withdrawal must have at most two decimal places"),
  payout_method: z.string().trim().min(1).max(120),
});

export const requestWithdrawal = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RequestInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Server not configured." };
    const user = await getAuthedUser();
    if (!user || user.id !== data.organizer_id) return { ok: false as const, error: "Unauthorized" };

    // Rate limit: 5 withdrawal requests per organizer per hour
    const rl = await checkRateLimit(data.organizer_id, "withdrawal.request", 5, 3600);
    if (!rl.ok) return { ok: false as const, error: "Too many withdrawal attempts. Please wait." };

    const { data: c } = await supabaseAdmin.from("campaigns").select("organizer_id,status").eq("id", data.campaign_id).maybeSingle();
    if (!c || c.organizer_id !== data.organizer_id) return { ok: false as const, error: "Not your campaign." };
    if (c.status === "suspended") return { ok: false as const, error: "Campaign is suspended." };

    const { data: profile } = await supabaseAdmin.from("profiles").select("suspended,fraud_score").eq("id", data.organizer_id).maybeSingle();
    if (profile?.suspended) {
      await notifyUser(data.organizer_id, "withdrawal.blocked", "Withdrawal blocked", "Your account is suspended. Contact support.", "/dashboard/security");
      return { ok: false as const, error: "Account suspended. Contact support." };
    }
    if (Number(profile?.fraud_score || 0) >= 60) {
      return { ok: false as const, error: "Withdrawals locked pending risk review." };
    }

    const { data: verifs } = await supabaseAdmin.from("verification_requests")
      .select("type,status").eq("user_id", data.organizer_id).eq("status", "approved");
    const types = new Set((verifs ?? []).map((v: any) => v.type));
    if (!types.has("identity")) return { ok: false as const, error: "Identity verification required before withdrawal." };
    if (!types.has("payout")) return { ok: false as const, error: "Payout verification required before withdrawal." };

    // Gates: open high-risk review on campaign or user
    if (await hasOpenHighRisk("campaign", data.campaign_id)) {
      return { ok: false as const, error: "Open risk review on this campaign." };
    }
    if (await hasOpenHighRisk("user", data.organizer_id)) {
      return { ok: false as const, error: "Open risk review on your account." };
    }
    if (await hasOpenRefund(data.campaign_id)) {
      return { ok: false as const, error: "Withdrawals are blocked while a refund request is open." };
    }
    // Partially refunded donations require reconciliation before any payout.
    const { count: partialRefundCount, error: refundCheckError } = await supabaseAdmin.from("donations")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", data.campaign_id).eq("refund_status", "partial");
    if (refundCheckError || (partialRefundCount ?? 0) > 0) {
      return { ok: false as const, error: "Withdrawals are blocked pending refund reconciliation." };
    }
    if (await hasUnresolvedSevereReports(data.campaign_id, 3)) {
      return { ok: false as const, error: "Campaign has unresolved reports under review." };
    }

    // Score & record event
    const score = await scoreWithdrawal({ campaign_id: data.campaign_id, organizer_id: data.organizer_id, amount: data.amount });
    await recordFraudEventInternal({
      user_id: data.organizer_id, campaign_id: data.campaign_id,
      event_type: "withdrawal.requested", score,
      metadata: { amount: data.amount, payout_method: data.payout_method },
    });
    if (score >= 60) {
      await notifyUser(data.organizer_id, "withdrawal.blocked", "Withdrawal under review",
        `Your withdrawal request (${data.amount} CAD) requires risk team review before processing.`, "/dashboard/payout-security");
      return { ok: false as const, error: "Withdrawal flagged for manual review. You will be contacted." };
    }

    // This database transaction locks the campaign and reserves all pending
    // requests, preventing concurrent requests from oversubscribing donations.
    // Fail closed until the migration has been applied to the verified DB.
    const { data: requestId, error } = await supabaseAdmin.rpc("reserve_withdrawal", {
      p_campaign_id: data.campaign_id,
      p_organizer_id: user.id,
      p_amount: data.amount,
      p_payout_method: data.payout_method,
    });
    if (error) {
      console.error("[withdrawals] atomic reservation rejected", error.code);
      return { ok: false as const, error: "Withdrawal cannot be reserved. Check available funds, verification and unresolved refunds." };
    }
    return { ok: true as const, id: requestId as string };
  });

const ListInput = z.object({ organizer_id: z.string().uuid() });
export const listMyWithdrawals = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ListInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) return { rows: [] as any[] };
    const user = await getAuthedUser();
    if (!user || user.id !== data.organizer_id) return { rows: [] as any[] };
    const { data: rows } = await supabaseAdmin
      .from("withdrawal_requests")
      .select("id,campaign_id,amount,payout_method,status,admin_notes,created_at")
      .eq("organizer_id", data.organizer_id)
      .order("created_at", { ascending: false });
    return { rows: rows ?? [] };
  });

export const listAllWithdrawals = createServerFn({ method: "POST" }).handler(async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { rows: [] as any[], error: guard.error };
  if (!supabaseAdminConfigured || !supabaseAdmin) return { rows: [] as any[] };
  const { data: rows } = await supabaseAdmin
    .from("withdrawal_requests")
    .select("id,campaign_id,organizer_id,amount,payout_method,status,admin_notes,created_at")
    .order("created_at", { ascending: false });
  return { rows: rows ?? [] };
});

const UpdateInput = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "approved", "rejected"]),
  admin_notes: z.string().max(1000).optional().default(""),
});
export const updateWithdrawalStatus = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Not configured" };
    // No verified bank/Stripe Connect payout: prevent invented paid states.
    const { data: current, error: lookupError } = await supabaseAdmin.from("withdrawal_requests")
      .select("status").eq("id", data.id).maybeSingle();
    if (lookupError || !current) return { ok: false as const, error: "Withdrawal not found" };
    if (current.status !== "pending" && current.status !== data.status)
      return { ok: false as const, error: "An approved or paid withdrawal cannot be reset" };
    const { data: updated, error } = await supabaseAdmin.from("withdrawal_requests").update({
      status: data.status, admin_notes: data.admin_notes,
    }).eq("id", data.id).eq("status", current.status).select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Withdrawal was changed concurrently" };
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "withdrawal.update",
      target_type: "withdrawal_request", target_id: data.id,
      metadata: { status: data.status },
    });
    // Notify organizer
    const { data: w } = await supabaseAdmin.from("withdrawal_requests").select("organizer_id,amount").eq("id", data.id).maybeSingle();
    if (w?.organizer_id) {
      await notifyUser(w.organizer_id, "withdrawal.update", `Withdrawal ${data.status}`,
        `Your withdrawal (${Number(w.amount).toFixed(2)} CAD) is now ${data.status}.`, "/dashboard/withdrawals");
    }
    return { ok: true as const };
  });
