import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { requireAdmin } from "./auth.server";

const SubmitInput = z.object({
  campaign_id: z.string().uuid(),
  reporter_email: z.string().trim().email().max(255),
  reason: z.string().min(1).max(120),
  details: z.string().trim().max(2000).optional().default(""),
  // honeypot
  hp: z.string().max(0).optional().default(""),
});

export const submitReport = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SubmitInput.parse(d))
  .handler(async ({ data }) => {
    if (data.hp) return { ok: true as const }; // silently drop bots
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Server not configured" };
    const { error } = await supabaseAdmin.from("reports").insert({
      campaign_id: data.campaign_id,
      reporter_email: data.reporter_email,
      reason: data.reason,
      details: data.details,
      status: "open",
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const listReports = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ status: z.string().max(40).optional().default("") }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin.from("reports")
      .select("id,campaign_id,reporter_email,reason,details,status,admin_notes,created_at")
      .order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: rows } = await q;
    return { rows: rows ?? [] };
  });

export const updateReport = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["open", "reviewing", "resolved", "dismissed"]),
      admin_notes: z.string().max(2000).optional().default(""),
      suspend_campaign_id: z.string().uuid().optional(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("reports").update({
      status: data.status, admin_notes: data.admin_notes, updated_at: new Date().toISOString(),
    }).eq("id", data.id);
    if (error) return { ok: false as const, error: error.message };
    if (data.suspend_campaign_id) {
      await supabaseAdmin.from("campaigns").update({ status: "suspended" }).eq("id", data.suspend_campaign_id);
    }
    return { ok: true as const };
  });
