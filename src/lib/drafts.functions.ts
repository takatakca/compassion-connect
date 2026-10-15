import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { getAuthedUser } from "./auth.server";
import type { Campaign } from "./types";
import { isCadCents } from "./payment-state";
import { validateDraftForReview, FUNDRAISER_CONSENT_VERSION } from "./fundraiser-review";

const DraftInput = z.object({
  id: z.string().uuid().optional(),
  title: z.string().max(200).optional().default(""),
  story: z.string().max(20000).optional().default(""),
  category: z.string().max(80).optional().default(""),
  goal_amount: z.number().finite().min(0).max(10_000_000).refine(isCadCents, "Use whole cents").optional().default(0),
  city: z.string().max(120).optional().default(""),
  province: z.string().max(4).optional().default("ON"),
  urgency: z.enum(["normal", "urgent", "critical"]).optional().default("normal"),
  deadline: z.string().optional().nullable(),
  cover_image_url: z.string().max(2000).optional().default(""),
  beneficiary_type: z.string().max(40).optional().default("myself"),
  beneficiary_name: z.string().max(200).optional().default(""),
  organizer_name: z.string().max(200).optional().default(""),
  organizer_email: z.string().max(200).optional().default(""),
  organizer_phone: z.string().max(60).optional().default(""),
  organizer_relationship: z.string().max(120).optional().default(""),
});

function normalize(input: z.infer<typeof DraftInput>, organizer_id: string) {
  return {
    organizer_id,
    title: input.title || "Untitled draft",
    story: input.story,
    category: input.category || null,
    goal_amount: input.goal_amount && input.goal_amount > 0 ? input.goal_amount : 100,
    city: input.city,
    province: input.province,
    urgency: input.urgency,
    deadline: input.deadline || null,
    cover_image_url: input.cover_image_url || null,
    beneficiary_type: input.beneficiary_type,
    beneficiary_name: input.beneficiary_name || null,
    organizer_name: input.organizer_name,
    organizer_email: input.organizer_email || null,
    organizer_phone: input.organizer_phone || null,
    organizer_relationship: input.organizer_relationship || null,
  };
}

export const saveDraftCampaign = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => DraftInput.parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "Unauthorized" };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const row = { ...normalize(data, user.id), status: "draft" as const, updated_at: new Date().toISOString() };
    if (data.id) {
      // Ownership check
      const { data: existing } = await supabaseAdmin
        .from("campaigns").select("organizer_id,status").eq("id", data.id).maybeSingle();
      if (!existing || existing.organizer_id !== user.id) {
        return { ok: false as const, error: "Not found" };
      }
      if (existing.status !== "draft") {
        return { ok: false as const, error: "Campaign is no longer a draft" };
      }
      const { data: updated, error } = await supabaseAdmin.from("campaigns")
        .update(row).eq("id", data.id).eq("organizer_id", user.id).eq("status", "draft")
        .select("id").maybeSingle();
      if (error || !updated) return { ok: false as const, error: "Draft changed before it could be saved" };
      return { ok: true as const, id: data.id };
    }
    const { data: created, error } = await supabaseAdmin.from("campaigns").insert(row).select("id").single();
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, id: created.id as string };
  });

export const getMyDraftCampaigns = createServerFn({ method: "GET" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { rows: [] as Campaign[] };
  const { data } = await supabaseAdmin
    .from("campaigns").select("*").eq("organizer_id", user.id).eq("status", "draft")
    .order("updated_at", { ascending: false });
  return { rows: (data ?? []) as Campaign[] };
});

export const getDraftCampaignById = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { row: null as Campaign | null };
    const { data: row } = await supabaseAdmin
      .from("campaigns").select("*").eq("id", data.id).eq("organizer_id", user.id).maybeSingle();
    return { row: (row as Campaign) ?? null };
  });

const ConsentInput = z.object({
  id: z.string().uuid(),
  consent_truthful: z.boolean().refine(Boolean, "Truthfulness consent required"),
  consent_permission: z.boolean().refine(Boolean, "Beneficiary permission required"),
  consent_verification: z.boolean().refine(Boolean, "Verification agreement required"),
  consent_terms: z.boolean().refine(Boolean, "Terms agreement required"),
}).strict();

export const publishDraftCampaign = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ConsentInput.parse(input))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "Unauthorized" };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { data: existing, error: lookupError } = await supabaseAdmin.from("campaigns")
      .select("organizer_id,status,title,story,category,goal_amount,city,province,organizer_name,organizer_email")
      .eq("id", data.id).maybeSingle();
    if (lookupError || !existing || existing.organizer_id !== user.id)
      return { ok: false as const, error: "Fundraiser not found" };
    if (existing.status !== "draft") return { ok: false as const, error: "Already submitted" };
    const validationError = validateDraftForReview(existing);
    if (validationError) return { ok: false as const, error: validationError };
    const submittedAt = new Date().toISOString();
    // Persist all four consent assertions atomically with the status transition.
    // New database columns are a gated migration and cannot be omitted silently.
    const { data: submitted, error } = await supabaseAdmin.from("campaigns")
      .update({
        status: "pending",
        legal_consented_at: submittedAt,
        legal_consents: {
          consent_truthful: data.consent_truthful,
          consent_permission: data.consent_permission,
          consent_verification: data.consent_verification,
          consent_terms: data.consent_terms,
          version: FUNDRAISER_CONSENT_VERSION,
          submitted_by: user.id,
        },
        updated_at: submittedAt,
      })
      .eq("id", data.id).eq("organizer_id", user.id).eq("status", "draft")
      .select("id").maybeSingle();
    if (error || !submitted) return { ok: false as const, error: "Unable to submit fundraiser; verify the database migration and retry" };
    return { ok: true as const, id: submitted.id as string };
  });
