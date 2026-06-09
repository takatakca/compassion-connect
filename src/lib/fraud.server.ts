// Server-only fraud + rate-limiting + notification helpers.
// These are NOT serverFn endpoints — they are imported and called by other
// server functions (donations, withdrawals, reports, verification, webhook).
import { supabaseAdmin } from "./supabase-admin.server";

export type Severity = "low" | "medium" | "high" | "critical";
export function severityFor(score: number): Severity {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 30) return "medium";
  return "low";
}

export async function recordFraudEventInternal(input: {
  user_id?: string | null;
  campaign_id?: string | null;
  donation_id?: string | null;
  event_type: string;
  score?: number;
  metadata?: Record<string, unknown>;
}) {
  if (!supabaseAdmin) return;
  const score = Math.max(0, Math.min(100, input.score ?? 0));
  const severity = severityFor(score);
  await supabaseAdmin.from("fraud_events").insert({
    user_id: input.user_id ?? null,
    campaign_id: input.campaign_id ?? null,
    donation_id: input.donation_id ?? null,
    event_type: input.event_type,
    severity,
    score,
    metadata: (input.metadata ?? {}) as any,
  });

  // Auto-open risk review for high/critical
  if (severity === "high" || severity === "critical") {
    const target_type = input.campaign_id ? "campaign" : input.user_id ? "user" : input.donation_id ? "donation" : null;
    const target_id = input.campaign_id || input.user_id || input.donation_id;
    if (target_type && target_id) {
      await openRiskReviewIfNeeded({ target_type, target_id, risk_score: score, reason: input.event_type });
    }
  }

  // Bump profile fraud_score (capped 100) when user-scoped event recorded
  if (input.user_id && score > 0) {
    const { data: p } = await supabaseAdmin.from("profiles").select("fraud_score").eq("id", input.user_id).maybeSingle();
    const next = Math.min(100, Number(p?.fraud_score || 0) + Math.round(score / 4));
    await supabaseAdmin.from("profiles").update({ fraud_score: next }).eq("id", input.user_id);
  }
}

export async function openRiskReviewIfNeeded(input: {
  target_type: string; target_id: string; risk_score: number; reason: string;
}) {
  if (!supabaseAdmin) return;
  const { data: existing } = await supabaseAdmin
    .from("risk_reviews").select("id,risk_score")
    .eq("target_type", input.target_type).eq("target_id", input.target_id)
    .eq("status", "open").maybeSingle();
  if (existing) {
    // Update score upward if higher
    if (input.risk_score > Number(existing.risk_score || 0)) {
      await supabaseAdmin.from("risk_reviews")
        .update({ risk_score: input.risk_score, reason: input.reason, updated_at: new Date().toISOString() })
        .eq("id", existing.id);
    }
    return;
  }
  await supabaseAdmin.from("risk_reviews").insert({ ...input, status: "open" });
  // Notify admins
  await notifyAdmins("risk.opened", "Risk review opened",
    `${input.target_type} flagged (score ${input.risk_score}): ${input.reason}`, "/admin/fraud");
}

// ---------- Scoring (uses real DB signals) ----------

export async function scoreCampaign(campaign_id: string): Promise<number> {
  if (!supabaseAdmin) return 0;
  let score = 0;
  const { data: c } = await supabaseAdmin.from("campaigns")
    .select("organizer_id,goal_amount,created_at,status").eq("id", campaign_id).maybeSingle();
  if (!c) return 0;

  const ageDays = (Date.now() - new Date(c.created_at).getTime()) / 86400000;
  if (ageDays < 1) score += 15;
  else if (ageDays < 7) score += 5;
  if (Number(c.goal_amount) > 500000) score += 30;
  else if (Number(c.goal_amount) > 100000) score += 15;
  if (c.status === "suspended") score += 50;

  const { count: reports } = await supabaseAdmin.from("reports")
    .select("id", { count: "exact", head: true }).eq("campaign_id", campaign_id).neq("status", "dismissed");
  score += Math.min(45, (reports ?? 0) * 12);

  const { count: failedDonations } = await supabaseAdmin.from("donations")
    .select("id", { count: "exact", head: true }).eq("campaign_id", campaign_id).eq("payment_status", "failed");
  score += Math.min(15, (failedDonations ?? 0) * 3);

  const { count: refunds } = await supabaseAdmin.from("refund_requests")
    .select("id", { count: "exact", head: true }).eq("campaign_id", campaign_id).in("status", ["pending", "approved", "processed"]);
  score += Math.min(20, (refunds ?? 0) * 5);

  if (c.organizer_id) {
    const { data: org } = await supabaseAdmin.from("profiles").select("suspended,fraud_score").eq("id", c.organizer_id).maybeSingle();
    if (org?.suspended) score += 40;
    score += Math.min(20, Number(org?.fraud_score || 0) / 5);
  }
  return Math.min(100, score);
}

export async function scoreUser(user_id: string): Promise<number> {
  if (!supabaseAdmin) return 0;
  let score = 0;
  const { data: p } = await supabaseAdmin.from("profiles")
    .select("created_at,phone_verified,email_verified,suspended,fraud_score").eq("id", user_id).maybeSingle();
  if (!p) return 0;
  score += Number(p.fraud_score || 0);
  if (!p.email_verified) score += 5;
  if (!p.phone_verified) score += 5;
  if (p.suspended) score += 40;
  const ageDays = (Date.now() - new Date(p.created_at).getTime()) / 86400000;
  if (ageDays < 1) score += 15;
  const { count: campaigns } = await supabaseAdmin.from("campaigns")
    .select("id", { count: "exact", head: true }).eq("organizer_id", user_id);
  if ((campaigns ?? 0) > 5) score += 15;
  const { count: rejectedVerifs } = await supabaseAdmin.from("verification_requests")
    .select("id", { count: "exact", head: true }).eq("user_id", user_id).eq("status", "rejected");
  score += Math.min(25, (rejectedVerifs ?? 0) * 10);
  return Math.min(100, score);
}

export async function scoreDonation(input: {
  campaign_id: string; donor_email: string; amount: number;
}): Promise<number> {
  if (!supabaseAdmin) return 0;
  let score = 0;
  if (input.amount > 5000) score += 25;
  else if (input.amount > 2000) score += 10;

  const { data: c } = await supabaseAdmin.from("campaigns")
    .select("organizer_id,created_at,goal_amount").eq("id", input.campaign_id).maybeSingle();
  if (!c) return score;

  // Newly-created campaign
  const ageDays = (Date.now() - new Date(c.created_at).getTime()) / 86400000;
  if (ageDays < 1) score += 15;
  if (Number(c.goal_amount) > 250000) score += 10;

  // Donor email matches organizer email = self-donation laundering signal
  if (c.organizer_id) {
    const { data: org } = await supabaseAdmin.from("profiles").select("email").eq("id", c.organizer_id).maybeSingle();
    if (org?.email && input.donor_email && org.email.toLowerCase() === input.donor_email.toLowerCase()) {
      score += 50;
    }
  }
  return Math.min(100, score);
}

export async function scoreWithdrawal(input: {
  campaign_id: string; organizer_id: string; amount: number;
}): Promise<number> {
  if (!supabaseAdmin) return 0;
  let score = 0;
  // Withdrawal soon after large donation = velocity flag
  const { data: recent } = await supabaseAdmin.from("donations")
    .select("amount,created_at").eq("campaign_id", input.campaign_id)
    .eq("payment_status", "succeeded").order("created_at", { ascending: false }).limit(20);
  const now = Date.now();
  const recentLarge = (recent ?? []).filter((d) =>
    Number(d.amount) >= 1000 && (now - new Date(d.created_at).getTime()) < 24 * 3600 * 1000
  );
  if (recentLarge.length > 0) score += 25;

  if (input.amount > 50000) score += 25;
  else if (input.amount > 10000) score += 10;

  const campaignScore = await scoreCampaign(input.campaign_id);
  score += Math.round(campaignScore / 3);

  const userScore = await scoreUser(input.organizer_id);
  score += Math.round(userScore / 4);

  return Math.min(100, score);
}

// ---------- Rate limiting (DB-backed, sliding window) ----------

export async function checkRateLimit(
  key: string, action: string, limit: number, windowSeconds: number, metadata?: Record<string, unknown>
): Promise<{ ok: boolean; count: number }> {
  if (!supabaseAdmin) return { ok: true, count: 0 };
  const since = new Date(Date.now() - windowSeconds * 1000).toISOString();
  const { count } = await supabaseAdmin.from("rate_limit_events")
    .select("id", { count: "exact", head: true })
    .eq("key", key).eq("action", action).gte("created_at", since);
  const current = count ?? 0;
  if (current >= limit) return { ok: false, count: current };
  await supabaseAdmin.from("rate_limit_events").insert({
    key, action, metadata: (metadata ?? {}) as any,
  });
  return { ok: true, count: current + 1 };
}

// ---------- Admin notifications ----------

export async function notifyAdmins(type: string, title: string, message: string, link?: string) {
  if (!supabaseAdmin) return;
  const { data: admins } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin");
  if (!admins || admins.length === 0) return;
  const rows = admins.map((a) => ({
    user_id: a.user_id, type, title, message, link: link ?? null,
  }));
  await supabaseAdmin.from("notifications").insert(rows);
}

export async function notifyUser(user_id: string, type: string, title: string, message: string, link?: string) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("notifications").insert({ user_id, type, title, message, link: link ?? null });
}

// ---------- Helpers callers use directly ----------

export async function hasOpenHighRisk(target_type: string, target_id: string): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const { data } = await supabaseAdmin.from("risk_reviews")
    .select("risk_score,status").eq("target_type", target_type).eq("target_id", target_id)
    .eq("status", "open");
  return (data ?? []).some((r) => Number(r.risk_score || 0) >= 60);
}

export async function hasOpenCriticalRisk(target_type: string, target_id: string): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const { data } = await supabaseAdmin.from("risk_reviews")
    .select("risk_score,status").eq("target_type", target_type).eq("target_id", target_id)
    .eq("status", "open");
  return (data ?? []).some((r) => Number(r.risk_score || 0) >= 80);
}

export async function hasOpenRefund(campaign_id: string): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const { count } = await supabaseAdmin.from("refund_requests")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaign_id).in("status", ["pending", "approved"]);
  return (count ?? 0) > 0;
}

export async function hasUnresolvedSevereReports(campaign_id: string, threshold = 3): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const { count } = await supabaseAdmin.from("reports")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaign_id).in("status", ["open", "reviewing"]);
  return (count ?? 0) >= threshold;
}
