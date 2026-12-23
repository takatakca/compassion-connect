// Law 25 self-service: a signed-in person can download what REVERS holds about
// them and file a deletion request. Deletion is a request, not an instant wipe:
// donation and payout records must be kept for legal reasons, so the person in
// charge reviews each request (privacy policy: answer within 30 days).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAuthedUser } from "./auth.server";
import { supabaseAdmin } from "./supabase-admin.server";
import { collectAccountExportRows, DELETION_MARKER, deletionRequestMessage } from "./account-data";

// Explicit export projection from supabase/schema.sql; omit processor IDs,
 // third-party beneficiary details, internal notes and arbitrary metadata.
const EXPORT_COLUMNS = {
  profiles: "id,full_name,email,phone,created_at",
  campaigns: "id,organizer_id,title,story,category,goal_amount,raised_amount,city,province,urgency,status,donation_count,organizer_name,organizer_email,organizer_phone,organizer_relationship,deadline,legal_consented_at,created_at,updated_at",
  donations: "id,campaign_id,donor_user_id,donor_name,donor_email,amount,platform_tip,processing_fee,message,anonymous,payment_status,stripe_fee,net_amount,receipt_number,created_at",
  withdrawal_requests: "id,campaign_id,organizer_id,amount,payout_method,status,created_at",
  verification_requests: "id,user_id,campaign_id,type,status,legal_name,date_of_birth,address_line1,city,province,postal_code,country,notes,created_at,updated_at",
  notifications: "id,user_id,type,title,message,read,created_at",
} as const;

async function rows(table: keyof typeof EXPORT_COLUMNS, column: string, id: string) {
  const admin = supabaseAdmin;
  if (!admin) throw new Error("export:not_configured");

  return collectAccountExportRows(async (afterId) => {
    let query = admin.from(table).select(EXPORT_COLUMNS[table]).eq(column, id).order("id", { ascending: true }).limit(500);
    if (afterId !== null) query = query.gt("id", afterId);
    const { data, error } = await query;
    if (error || !Array.isArray(data)) throw new Error(`export:${table}`);
    return data;
  });
}

export const exportMyData = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user) return { ok: false as const, error: "unauthorized" };
  if (!supabaseAdmin) return { ok: false as const, error: "not_configured" };
  try {
    const [profile, campaigns, donations, withdrawals, verifications, notifications] = await Promise.all([
      rows("profiles", "id", user.id),
      rows("campaigns", "organizer_id", user.id),
      rows("donations", "donor_user_id", user.id),
      rows("withdrawal_requests", "organizer_id", user.id),
      rows("verification_requests", "user_id", user.id),
      rows("notifications", "user_id", user.id),
    ]);
    // Returned as a JSON string: rows are arbitrary columns, the client only saves the file.
    return {
      ok: true as const,
      json: JSON.stringify({
        exported_at: new Date().toISOString(),
        account: { id: user.id, email: user.email },
        profile: profile[0] ?? null,
        campaigns,
        donations,
        withdrawal_requests: withdrawals,
        // Request records only. Identity documents stay in private storage and
        // are provided on request by the person in charge.
        verification_requests: verifications,
        notifications,
      }, null, 2),
    };
  } catch {
    console.error("[privacy] export failed");
    return { ok: false as const, error: "error" };
  }
});

export const requestAccountDeletion = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ note: z.string().max(1000).optional().default("") }).parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "unauthorized" };
    if (!supabaseAdmin) return { ok: false as const, error: "not_configured" };
    if (!user.email) return { ok: false as const, error: "no_email" };

    // One open request per account.
    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("contact_requests")
      .select("id")
      .eq("topic", "privacy")
      .neq("status", "closed")
      .like("message", `${DELETION_MARKER} user=${user.id}%`)
      .limit(1);
    if (lookupError) return { ok: false as const, error: "error" };
    if (existing && existing.length > 0) return { ok: true as const, already: true };

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles").select("full_name").eq("id", user.id).maybeSingle();
    if (profileError) return { ok: false as const, error: "error" };
    const { error } = await supabaseAdmin.from("contact_requests").insert({
      topic: "privacy",
      name: (profile?.full_name as string | null) || user.email,
      email: user.email,
      message: deletionRequestMessage(user.id, data.note),
    });
    if (error?.code === "23505") {
      const { data: duplicate, error: duplicateError } = await supabaseAdmin.from("contact_requests").select("id").eq("topic", "privacy").neq("status", "closed").like("message", `${DELETION_MARKER} user=${user.id}%`).limit(1);
      if (!duplicateError && duplicate?.length) return { ok: true as const, already: true };
    }
    if (error) {
      console.error("[privacy] deletion request failed");
      return { ok: false as const, error: "error" };
    }
    return { ok: true as const, already: false };
  });
