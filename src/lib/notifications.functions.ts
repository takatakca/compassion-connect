import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { getAuthedUser } from "./auth.server";

export const listMyNotifications = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { rows: [] as any[], unread: 0 };
  const { data, count } = await supabaseAdmin.from("notifications")
    .select("*", { count: "exact" }).eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).filter((r) => !r.read).length;
  return { rows: data ?? [], unread, total: count ?? 0 };
});

export const markNotificationRead = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ok: false as const, error: "Unauthorized" };
    const { error } = await supabaseAdmin.from("notifications").update({ read: true })
      .eq("id", data.id).eq("user_id", user.id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { ok: false as const };
  await supabaseAdmin.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
  return { ok: true as const };
});

// ------- Server-only placeholder helpers (call from other server fns / webhook) -------
async function notify(user_id: string, type: string, title: string, message: string, link?: string, metadata?: unknown) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("notifications").insert({ user_id, type, title, message, link, metadata: metadata as any });
}
export const _internal = { notify };

// Email/SMS placeholders — wire to Resend/Postmark/Twilio later.
export async function notifyOrganizerDonationReceived(userId: string, amount: number, campaignTitle: string) {
  await notify(userId, "donation.received", "New donation received", `$${amount.toFixed(2)} for ${campaignTitle}`, "/dashboard/donations");
}
export async function notifyDonorReceiptReady(userId: string, receiptNumber: string) {
  await notify(userId, "receipt.ready", "Your donation receipt is ready", `Receipt ${receiptNumber}`, "/dashboard/donations");
}
export async function notifyAdminReportSubmitted(adminUserId: string, campaignId: string) {
  await notify(adminUserId, "report.new", "New fundraiser report submitted", `Campaign ${campaignId.slice(0, 8)}…`, "/admin/reports");
}
export async function notifyVerificationStatusChanged(userId: string, status: string) {
  await notify(userId, "verification.update", "Verification status updated", `Your verification is now: ${status}`, "/dashboard/verification");
}
