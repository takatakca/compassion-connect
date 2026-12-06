// Server-only internal notification helpers.
import { supabaseAdmin } from "./supabase-admin.server";

// ------- Server-only placeholder helpers (call from other server fns / webhook) -------
async function notify(user_id: string, type: string, title: string, message: string, link?: string, metadata?: unknown) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("notifications").insert({ user_id, type, title, message, link, metadata: metadata as any });
}
export const _internal = { notify };

// Email/SMS placeholders — email via SMTP (src/lib/smtp.server.ts), SMS via Twilio. No Resend.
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
