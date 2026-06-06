import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { calculateAvailableBalance, getAuthedUser, requireAdmin } from "./auth.server";

const RequestInput = z.object({
  campaign_id: z.string().uuid(),
  organizer_id: z.string().uuid(),
  amount: z.number().min(10).max(1000000),
  payout_method: z.string().trim().min(1).max(120),
});

export const requestWithdrawal = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RequestInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Server not configured." };
    // Authenticate caller and confirm they own the campaign
    const user = await getAuthedUser();
    if (!user || user.id !== data.organizer_id) return { ok: false as const, error: "Unauthorized" };
    const { data: c } = await supabaseAdmin.from("campaigns").select("organizer_id,status").eq("id", data.campaign_id).maybeSingle();
    if (!c || c.organizer_id !== data.organizer_id) return { ok: false as const, error: "Not your campaign." };
    if (c.status === "suspended") return { ok: false as const, error: "Campaign is suspended." };

    // Require approved identity + payout verification, and good standing
    const { data: profile } = await supabaseAdmin.from("profiles").select("suspended,fraud_score").eq("id", data.organizer_id).maybeSingle();
    if (profile?.suspended) return { ok: false as const, error: "Account suspended. Contact support." };
    if (Number(profile?.fraud_score || 0) >= 60) return { ok: false as const, error: "Withdrawals locked pending risk review." };

    const { data: verifs } = await supabaseAdmin.from("verification_requests")
      .select("type,status").eq("user_id", data.organizer_id).eq("status", "approved");
    const types = new Set((verifs ?? []).map((v: any) => v.type));
    if (!types.has("identity")) return { ok: false as const, error: "Identity verification required before withdrawal." };
    if (!types.has("payout")) return { ok: false as const, error: "Payout verification required before withdrawal." };

    // No open critical reports or high-risk reviews on this campaign
    const { data: openReviews } = await supabaseAdmin.from("risk_reviews")
      .select("id").eq("target_type", "campaign").eq("target_id", data.campaign_id).eq("status", "open");
    if ((openReviews ?? []).length > 0) return { ok: false as const, error: "Open risk review on this campaign." };

    // Use available balance (succeeded - refunded - already-paid withdrawals), not raw raised_amount
    const available = await calculateAvailableBalance(data.campaign_id);
    if (data.amount > available) {
      return { ok: false as const, error: `Requested amount exceeds available balance (${available.toFixed(2)} CAD).` };
    }
    const { error } = await supabaseAdmin.from("withdrawal_requests").insert({
      campaign_id: data.campaign_id,
      organizer_id: data.organizer_id,
      amount: data.amount,
      payout_method: data.payout_method,
      status: "pending",
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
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
  status: z.enum(["pending", "approved", "paid", "rejected"]),
  admin_notes: z.string().max(1000).optional().default(""),
});
export const updateWithdrawalStatus = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => UpdateInput.parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("withdrawal_requests").update({
      status: data.status, admin_notes: data.admin_notes,
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });
