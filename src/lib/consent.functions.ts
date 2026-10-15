import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAuthedUser } from "./auth.server";
import { supabaseAdmin } from "./supabase-admin.server";
import { FUNDRAISER_CONSENT_VERSION, hasRecordedFundraiserConsent, validateDraftForReview } from "./fundraiser-review";

export const listPendingFundraiserConsents = createServerFn({ method: "POST" })
  .handler(async () => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ids: [] as string[] };
    const { data, error } = await supabaseAdmin.from("campaigns")
      .select("id,organizer_id,legal_consents,legal_consented_at")
      .eq("organizer_id", user.id).eq("status", "pending").limit(100);
    if (error) return { ids: [] as string[], error: "Unable to load consent status" };
    return { ids: (data ?? []).filter((c) => !hasRecordedFundraiserConsent(c)).map((c) => c.id) };
  });

const ReconsentInput = z.object({
  id: z.string().uuid(),
  consent_truthful: z.boolean().refine(Boolean, "Truthfulness consent is required"),
  consent_permission: z.boolean().refine(Boolean, "Beneficiary permission is required"),
  consent_verification: z.boolean().refine(Boolean, "Verification consent is required"),
  consent_terms: z.boolean().refine(Boolean, "Terms consent is required"),
}).strict();

export const recordPendingFundraiserConsents = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ReconsentInput.parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ok: false as const, error: "Unauthorized" };
    const { data: campaign, error: lookupError } = await supabaseAdmin.from("campaigns")
      .select("id,organizer_id,status,title,story,category,goal_amount,city,province,organizer_name,organizer_email")
      .eq("id", data.id).eq("organizer_id", user.id).maybeSingle();
    if (lookupError || !campaign) return { ok: false as const, error: "Fundraiser not found" };
    if (campaign.status !== "pending") return { ok: false as const, error: "Only pending fundraisers can renew consents" };
    const validationError = validateDraftForReview(campaign);
    if (validationError) return { ok: false as const, error: validationError };
    const timestamp = new Date().toISOString();
    const { data: updated, error } = await supabaseAdmin.from("campaigns")
      .update({
        legal_consented_at: timestamp,
        legal_consents: {
          consent_truthful: data.consent_truthful,
          consent_permission: data.consent_permission,
          consent_verification: data.consent_verification,
          consent_terms: data.consent_terms,
          version: FUNDRAISER_CONSENT_VERSION,
          submitted_by: user.id,
        },
        updated_at: timestamp,
      })
      .eq("id", data.id).eq("organizer_id", user.id).eq("status", "pending")
      .select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Unable to record consent on this fundraiser" };
    return { ok: true as const, id: updated.id as string };
  });
