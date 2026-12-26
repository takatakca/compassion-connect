import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { requireAdmin, getAuthedUser } from "./auth.server";
import {
  recordFraudEventInternal, openRiskReviewIfNeeded,
  scoreCampaign, scoreUser, scoreDonation, scoreWithdrawal,
} from "./fraud.server";

const RecordInput = z.object({
  user_id: z.string().uuid().nullable().optional(),
  campaign_id: z.string().uuid().nullable().optional(),
  donation_id: z.string().uuid().nullable().optional(),
  event_type: z.string().min(1).max(80),
  score: z.number().min(0).max(100).default(0),
  metadata: z.record(z.string(), z.any()).optional().default({}),
});

export const recordFraudEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RecordInput.parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    await recordFraudEventInternal(data);
    return { ok: true as const };
  });

export const calculateUserRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ user_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { score: null, error: guard.error };
    return { score: await scoreUser(data.user_id) };
  });

export const calculateCampaignRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ campaign_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { score: null, error: guard.error };
    return { score: await scoreCampaign(data.campaign_id) };
  });

export const calculateDonationRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ donation_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { score: null, error: guard.error };
    if (!supabaseAdmin) return { score: null, error: "Database unavailable" };
    const { data: d1 } = await supabaseAdmin.from("donations")
      .select("amount,donor_email,campaign_id").eq("id", data.donation_id).maybeSingle();
    if (!d1) return { score: null, error: "Donation not found" };
    const score = await scoreDonation({
      campaign_id: d1.campaign_id, donor_email: d1.donor_email ?? "", amount: Number(d1.amount),
    });
    return { score };
  });

export const calculateWithdrawalRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    campaign_id: z.string().uuid(),
    organizer_id: z.string().uuid(),
    amount: z.number().min(0),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { score: null, error: guard.error };
    return { score: await scoreWithdrawal(data) };
  });

export const createRiskReviewIfNeeded = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    target_type: z.enum(["user", "campaign", "donation", "withdrawal"]),
    target_id: z.string().uuid(),
    risk_score: z.number().min(0).max(100),
    reason: z.string().min(1).max(200),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (data.risk_score < 60) return { ok: true as const, created: false };
    await openRiskReviewIfNeeded(data);
    return { ok: true as const, created: true };
  });

export const listRiskReviews = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    status: z.string().max(40).optional().default("open"),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin.from("risk_reviews").select("*").order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: rows } = await q;
    return { rows: rows ?? [] };
  });

export const listFraudEvents = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    severity: z.string().max(20).optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin.from("fraud_events").select("*").order("created_at", { ascending: false }).limit(500);
    if (data.severity) q = q.eq("severity", data.severity);
    const { data: rows } = await q;
    return { rows: rows ?? [] };
  });

export const updateRiskReview = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["open", "reviewing", "cleared", "restricted", "escalated"]),
    admin_notes: z.string().max(2000).optional().default(""),
    suspend_target: z.boolean().optional().default(false),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("risk_reviews").update({
      status: data.status, admin_notes: data.admin_notes, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };

    // Optional: suspend the underlying campaign/user
    if (data.suspend_target) {
      const { data: r } = await supabaseAdmin.from("risk_reviews").select("target_type,target_id").eq("id", data.id).maybeSingle();
      if (r?.target_type === "campaign") {
        await supabaseAdmin.from("campaigns").update({ status: "suspended" }).eq("id", r.target_id);
        await supabaseAdmin.from("admin_audit_logs").insert({
          admin_user_id: guard.user.id, action: "campaign.suspend",
          target_type: "campaign", target_id: r.target_id, metadata: { via_risk_review: data.id },
        });
      } else if (r?.target_type === "user") {
        await supabaseAdmin.from("profiles").update({ suspended: true }).eq("id", r.target_id);
        await supabaseAdmin.from("admin_audit_logs").insert({
          admin_user_id: guard.user.id, action: "user.suspend",
          target_type: "user", target_id: r.target_id, metadata: { via_risk_review: data.id },
        });
      }
    }

    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "risk_review.update",
      target_type: "risk_review", target_id: data.id, metadata: { status: data.status },
    });
    return { ok: true as const };
  });

export const getMySecurityStatus = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { profile: null as any };
  const { data } = await supabaseAdmin.from("profiles")
    .select("email,phone,phone_verified,email_verified,security_level,suspended,fraud_score,last_login_at")
    .eq("id", user.id).maybeSingle();
  return { profile: data };
});
