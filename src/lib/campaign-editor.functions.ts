import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAuthedUser } from "./auth.server";
import { supabaseAdmin } from "./supabase-admin.server";

const EditorInput = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3).max(200),
  story: z.string().trim().min(20).max(20000),
  goal_amount: z.number().finite().min(1).max(10000000),
  category: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(120),
  province: z.enum(["AB","BC","MB","NB","NL","NS","NT","NU","ON","PE","QC","SK","YT"]),
  urgency: z.enum(["normal","urgent","critical"]),
  cover_image_url: z.string().max(2000),
}).strict();

export const updateCampaignDetails = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => EditorInput.parse(d))
  .handler(async ({ data }) => {
    const viewer = await getAuthedUser();
    if (!viewer) return { ok: false as const, error: "Unauthorized" };
    if (!supabaseAdmin) return { ok: false as const, error: "Database unavailable" };
    const { data: campaign, error: lookupError } = await supabaseAdmin.from("campaigns")
      .select("id,organizer_id,status").eq("id", data.id).maybeSingle();
    if (lookupError) return { ok: false as const, error: "Unable to load fundraiser" };
    if (!campaign || campaign.organizer_id !== viewer.id)
      return { ok: false as const, error: "Fundraiser not found or not owned by you" };
    if (!["draft", "pending", "active"].includes(campaign.status))
      return { ok: false as const, error: "Fundraiser cannot be edited in its current state" };
    const { id, ...fields } = data;
    const { data: updated, error } = await supabaseAdmin.from("campaigns")
      .update({ ...fields, updated_at: new Date().toISOString() })
      .eq("id", id).eq("organizer_id", viewer.id).in("status", ["draft","pending","active"])
      .select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Unable to save fundraiser" };
    return { ok: true as const };
  });
