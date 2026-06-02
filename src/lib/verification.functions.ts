import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { getAuthedUser, requireAdmin } from "./auth.server";

const SubmitInput = z.object({
  type: z.enum(["identity", "beneficiary", "nonprofit", "business", "payout"]),
  campaign_id: z.string().uuid().optional(),
  legal_name: z.string().trim().min(1).max(200),
  date_of_birth: z.string().optional(),
  address_line1: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  province: z.string().trim().max(40).optional().default(""),
  postal_code: z.string().trim().max(20).optional().default(""),
  country: z.string().trim().max(40).optional().default("CA"),
  notes: z.string().trim().max(2000).optional().default(""),
});

export const submitVerification = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SubmitInput.parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "Unauthorized" };
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Server not configured" };
    const { data: row, error } = await supabaseAdmin.from("verification_requests").insert({
      user_id: user.id,
      campaign_id: data.campaign_id ?? null,
      type: data.type,
      status: "pending",
      legal_name: data.legal_name,
      date_of_birth: data.date_of_birth || null,
      address_line1: data.address_line1,
      city: data.city,
      province: data.province,
      postal_code: data.postal_code,
      country: data.country,
      notes: data.notes,
    }).select().single();
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, id: row.id };
  });

export const listMyVerifications = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { rows: [] as any[] };
  const { data } = await supabaseAdmin.from("verification_requests")
    .select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  return { rows: data ?? [] };
});

export const listAllVerifications = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ status: z.string().max(40).optional().default("pending") }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin.from("verification_requests").select("*")
      .order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: rows } = await q;
    return { rows: rows ?? [] };
  });

export const updateVerification = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "approved", "rejected", "needs_more_info"]),
      admin_notes: z.string().max(2000).optional().default(""),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("verification_requests").update({
      status: data.status, admin_notes: data.admin_notes,
      reviewed_by: guard.user.id, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
    // Mirror to profile.verified on approved identity
    if (data.status === "approved") {
      const { data: v } = await supabaseAdmin.from("verification_requests")
        .select("user_id,type").eq("id", data.id).maybeSingle();
      if (v?.type === "identity") {
        await supabaseAdmin.from("profiles").update({ verified: true }).eq("id", v.user_id);
      }
    }
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "verification.update",
      target_type: "verification_request", target_id: data.id, metadata: { status: data.status },
    });
    return { ok: true as const };
  });
