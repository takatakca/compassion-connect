import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAdmin } from "./auth.server";
import { supabaseAdmin } from "./supabase-admin.server";
import { PUBLIC_CAMPAIGN_COLUMNS } from "./public-campaign";
import { hasRecordedFundraiserConsent } from "./fundraiser-review";
import type { Campaign } from "./types";

export type ModerationCampaign = Campaign & { has_legal_consent: boolean };

export const listModerationCampaigns = createServerFn({ method: "POST" })
  .handler(async () => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as ModerationCampaign[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as ModerationCampaign[], error: "Database unavailable" };
    // Private legal declarations remain server-side; expose only whether
    // approval is currently possible to the moderator UI.
    const { data, error } = await supabaseAdmin.from("campaigns")
      .select(`${PUBLIC_CAMPAIGN_COLUMNS},legal_consents,legal_consented_at`)
      .order("created_at", { ascending: false }).limit(500);
    if (error) return { rows: [] as ModerationCampaign[], error: "Unable to load campaigns" };
    const rows: ModerationCampaign[] = (data ?? []).map((record) => {
      const { legal_consents, legal_consented_at, ...publicFields } = record;
      return {
        ...publicFields,
        has_legal_consent: hasRecordedFundraiserConsent({
          organizer_id: record.organizer_id,
          legal_consents,
          legal_consented_at,
        }),
      } as unknown as ModerationCampaign;
    });
    return { rows };
  });

const ModerationInput = z.object({
  id: z.string().uuid(),
  status: z.enum(["active", "suspended"]).optional(),
  featured: z.boolean().optional(),
}).strict().refine((value) => value.status !== undefined || value.featured !== undefined);

export const moderateCampaign = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ModerationInput.parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Database unavailable" };

    const { data: current, error: lookupError } = await supabaseAdmin
      .from("campaigns").select("id,status,featured,organizer_id,legal_consents,legal_consented_at").eq("id", data.id).maybeSingle();
    if (lookupError || !current) return { ok: false as const, error: "Fundraiser not found" };
    if (data.status === "active" && current.status !== "pending")
      return { ok: false as const, error: "Only pending fundraisers can be approved" };
    if (data.status === "active" && !hasRecordedFundraiserConsent(current))
      return { ok: false as const, error: "The organizer must accept all four legal declarations before this fundraiser can be approved" };
    if (data.status === "suspended" && ["completed","suspended"].includes(current.status))
      return { ok: false as const, error: "This fundraiser cannot be suspended" };
    if (data.featured !== undefined && current.status !== "active")
      return { ok: false as const, error: "Only active fundraisers can be featured" };

    const change = {
      ...(data.status !== undefined ? { status: data.status } : {}),
      ...(data.featured !== undefined ? { featured: data.featured } : {}),
      updated_at: new Date().toISOString(),
    };
    const { data: updated, error } = await supabaseAdmin.from("campaigns").update(change)
      .eq("id", data.id).eq("status", current.status).select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Fundraiser changed before this decision was saved" };
    const { error: auditError } = await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "campaign.moderate",
      target_type: "campaign", target_id: data.id,
      metadata: { from: current.status, status: data.status, featured: data.featured },
    });
    if (auditError) console.error("[moderation] Unable to write audit event", auditError.message);
    return { ok: true as const };
  });
