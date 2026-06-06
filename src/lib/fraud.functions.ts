import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { requireAdmin, getAuthedUser } from "./auth.server";

type Severity = "low" | "medium" | "high" | "critical";
function severityFor(score: number): Severity {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 30) return "medium";
  return "low";
}

const RecordInput = z.object({
  user_id: z.string().uuid().nullable().optional(),
  campaign_id: z.string().uuid().nullable().optional(),
  donation_id: z.string().uuid().nullable().optional(),
  event_type: z.string().min(1).max(80),
  score: z.number().min(0).max(100).default(0),
  metadata: z.record(z.any()).optional().default({}),
});

export const recordFraudEvent = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RecordInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const severity = severityFor(data.score);
    const { error } = await supabaseAdmin.from("fraud_events").insert({
      user_id: data.user_id ?? null,
      campaign_id: data.campaign_id ?? null,
      donation_id: data.donation_id ?? null,
      event_type: data.event_type,
      severity,
      score: data.score,
      metadata: data.metadata,
    });
    if (error) return { ok: false as const, error: error.message };
    if (severity === "high" || severity === "critical") {
      await createRiskReviewInternal({
        target_type: data.campaign_id ? "campaign" : data.user_id ? "user" : "donation",
        target_id: (data.campaign_id || data.user_id || data.donation_id) as string,
        risk_score: data.score,
        reason: data.event_type,
      });
    }
    return { ok: true as const };
  });

async function createRiskReviewInternal(input: {
  target_type: string; target_id: string; risk_score: number; reason: string;
}) {
  if (!supabaseAdmin) return;
  const { data: existing } = await supabaseAdmin.from("risk_reviews")
    .select("id").eq("target_type", input.target_type).eq("target_id", input.target_id)
    .eq("status", "open").maybeSingle();
  if (existing) return;
  await supabaseAdmin.from("risk_reviews").insert({ ...input, status: "open" });
}

export const calculateUserRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ user_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdmin) return { score: 0 };
    let score = 0;
    const { data: p } = await supabaseAdmin.from("profiles")
      .select("created_at,phone_verified,email_verified,suspended").eq("id", data.user_id).maybeSingle();
    if (!p) return { score: 0 };
    if (!p.email_verified) score += 10;
    if (!p.phone_verified) score += 10;
    if (p.suspended) score += 50;
    const ageDays = (Date.now() - new Date(p.created_at).getTime()) / 86400000;
    if (ageDays < 1) score += 20;
    const { count: campaigns } = await supabaseAdmin.from("campaigns")
      .select("id", { count: "exact", head: true }).eq("organizer_id", data.user_id);
    if ((campaigns ?? 0) > 3) score += 15;
    return { score };
  });

export const calculateCampaignRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ campaign_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdmin) return { score: 0 };
    let score = 0;
    const { data: c } = await supabaseAdmin.from("campaigns")
      .select("organizer_id,goal_amount,created_at,status").eq("id", data.campaign_id).maybeSingle();
    if (!c) return { score: 0 };
    if (Number(c.goal_amount) > 250000) score += 25;
    const { count: reports } = await supabaseAdmin.from("reports")
      .select("id", { count: "exact", head: true }).eq("campaign_id", data.campaign_id);
    score += Math.min(40, (reports ?? 0) * 10);
    if (c.organizer_id) {
      const us = await supabaseAdmin.from("profiles").select("suspended,fraud_score").eq("id", c.organizer_id).maybeSingle();
      if (us.data?.suspended) score += 30;
      score += Math.min(20, Number(us.data?.fraud_score || 0) / 5);
    }
    return { score };
  });

export const calculateDonationRiskScore = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ donation_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdmin) return { score: 0 };
    let score = 0;
    const { data: d1 } = await supabaseAdmin.from("donations")
      .select("amount,donor_email,campaign_id").eq("id", data.donation_id).maybeSingle();
    if (!d1) return { score: 0 };
    if (Number(d1.amount) > 5000) score += 20;
    const { data: c } = await supabaseAdmin.from("campaigns")
      .select("organizer_id").eq("id", d1.campaign_id).maybeSingle();
    if (c?.organizer_id) {
      const { data: org } = await supabaseAdmin.from("profiles").select("email").eq("id", c.organizer_id).maybeSingle();
      if (org?.email && d1.donor_email && org.email.toLowerCase() === d1.donor_email.toLowerCase()) score += 60;
    }
    return { score };
  });

export const createRiskReviewIfNeeded = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    target_type: z.enum(["user","campaign","donation","withdrawal"]),
    target_id: z.string().uuid(),
    risk_score: z.number().min(0).max(100),
    reason: z.string().min(1).max(200),
  }).parse(d))
  .handler(async ({ data }) => {
    if (data.risk_score < 60) return { ok: true as const, created: false };
    await createRiskReviewInternal(data);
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
    status: z.enum(["open","reviewing","cleared","restricted","escalated"]),
    admin_notes: z.string().max(2000).optional().default(""),
  }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("risk_reviews").update({
      status: data.status, admin_notes: data.admin_notes, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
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
