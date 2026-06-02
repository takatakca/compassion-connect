import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { requireAdmin } from "./auth.server";

export const getPlatformSettings = createServerFn({ method: "POST" }).handler(async () => {
  if (!supabaseAdmin) return { settings: null };
  const { data } = await supabaseAdmin.from("platform_settings").select("*").eq("id", 1).maybeSingle();
  return { settings: data };
});

export const updatePlatformSettings = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      platform_tip_enabled: z.boolean(),
      suggested_tips: z.array(z.number().min(0).max(50)).min(1).max(5),
      processing_fee_text: z.string().max(500),
      minimum_donation: z.number().min(0).max(10000),
      max_goal_warning: z.number().min(1000).max(100000000),
      require_admin_approval: z.boolean(),
      require_verification_for_withdrawal: z.boolean(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("platform_settings").update({
      ...data, updated_at: new Date().toISOString(),
    }).eq("id", 1);
    if (error) return { ok: false as const, error: error.message };
    await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "settings.update", target_type: "platform_settings", target_id: "1",
      metadata: data as any,
    });
    return { ok: true as const };
  });
