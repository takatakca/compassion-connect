// Server-only helpers to authenticate the caller of a server function.
import { getRequestHeader } from "@tanstack/react-start/server";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";

export interface AuthedUser {
  id: string;
  email: string | null;
  emailConfirmed: boolean;
}

/**
 * Read the caller's Authorization header, validate the JWT against Supabase,
 * and return the user. Returns null if not configured / not authenticated.
 */
export async function getAuthedUser(): Promise<AuthedUser | null> {
  if (!supabaseAdminConfigured || !supabaseAdmin) return null;
  const header = getRequestHeader("authorization") || getRequestHeader("Authorization");
  if (!header) return null;
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) return null;
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    emailConfirmed: Boolean(data.user.email_confirmed_at),
  };
}

export async function requireAdmin(): Promise<
  { ok: true; user: AuthedUser } | { ok: false; error: string }
> {
  const user = await getAuthedUser();
  if (!user) return { ok: false, error: "Unauthorized" };
  if (!supabaseAdmin) return { ok: false, error: "Server not configured" };
  const { data, error } = await supabaseAdmin
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return { ok: false, error: error.message };
  if (!data) return { ok: false, error: "Forbidden — admin role required" };
  return { ok: true, user };
}

/**
 * Unreserved balance (succeeded donations minus pending/approved/paid requests).
 * This is the source of truth for organizer payouts (do not trust raised_amount alone).
 */
export async function calculateAvailableBalance(campaignId: string): Promise<number> {
  if (!supabaseAdmin) return 0;
  // Refunded rows have already left the 'succeeded' set. Subtracting them
  // again would double-count refunds and understate the organizer's balance.
  const [{ data: succeeded }, { data: paidWithdrawals }] = await Promise.all([
    supabaseAdmin
      .from("donations")
      .select("amount")
      .eq("campaign_id", campaignId)
      .eq("payment_status", "succeeded"),
    supabaseAdmin
      .from("withdrawal_requests")
      .select("amount")
      .eq("campaign_id", campaignId)
      .in("status", ["pending", "approved", "paid"]),
  ]);
  const sum = (rows: { amount: number | string }[] | null) =>
    (rows ?? []).reduce((s, r) => s + Number(r.amount || 0), 0);
  return Math.max(0, sum(succeeded) - sum(paidWithdrawals));
}
