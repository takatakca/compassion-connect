import { supabase, supabaseConfigured } from "./supabase";
import { SEED_CAMPAIGNS } from "./seed-data";
import type { Campaign, CampaignStatus, CampaignUpdate } from "./types";

const TABLE = "campaigns";

export async function getCampaigns(opts: { status?: CampaignStatus | "public" } = {}): Promise<Campaign[]> {
  const { status = "public" } = opts;
  if (!supabaseConfigured || !supabase) {
    return SEED_CAMPAIGNS.filter((c) => status === "public" ? c.status === "active" || c.status === "completed" : c.status === status);
  }
  let q = supabase.from(TABLE).select("*").order("created_at", { ascending: false });
  if (status === "public") q = q.in("status", ["active", "completed"]);
  else q = q.eq("status", status);
  const { data, error } = await q;
  if (error) { console.error(error); return []; }
  return (data ?? []) as Campaign[];
}

export async function getCampaignById(id: string): Promise<Campaign | null> {
  if (!supabaseConfigured || !supabase) {
    return SEED_CAMPAIGNS.find((c) => c.id === id) ?? null;
  }
  const { data, error } = await supabase.from(TABLE).select("*").eq("id", id).maybeSingle();
  if (error) { console.error(error); return null; }
  return (data as Campaign) ?? null;
}

export async function createCampaign(payload: Partial<Campaign>): Promise<Campaign | null> {
  if (!supabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.from(TABLE).insert(payload).select().single();
  if (error) throw error;
  return data as Campaign;
}

export async function updateCampaign(id: string, patch: Partial<Campaign>): Promise<Campaign | null> {
  if (!supabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.from(TABLE).update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id).select().single();
  if (error) throw error;
  return data as Campaign;
}

export async function getMyCampaigns(userId: string): Promise<Campaign[]> {
  if (!supabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from(TABLE).select("*").eq("organizer_id", userId).order("created_at", { ascending: false });
  if (error) { console.error(error); return []; }
  return (data ?? []) as Campaign[];
}

export async function getCampaignUpdates(campaignId: string): Promise<CampaignUpdate[]> {
  if (!supabaseConfigured || !supabase) return [];
  const { data, error } = await supabase.from("campaign_updates").select("*").eq("campaign_id", campaignId).order("created_at", { ascending: false });
  if (error) { console.error(error); return []; }
  return (data ?? []) as CampaignUpdate[];
}

export async function createCampaignUpdate(campaignId: string, title: string, content: string) {
  if (!supabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.from("campaign_updates").insert({ campaign_id: campaignId, title, content }).select().single();
  if (error) throw error;
  return data;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export async function uploadCoverImage(file: File, userId: string, campaignId?: string): Promise<string> {
  if (!supabaseConfigured || !supabase) throw new Error("Storage not available in preview mode");
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type. Use JPG, PNG, or WebP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be 8MB or less.");
  }
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-40);
  const scope = campaignId || "draft";
  const path = `${userId}/${scope}/${Date.now()}-${safeName || `cover.${ext}`}`;
  const { error } = await supabase.storage.from("campaign-media").upload(path, file, {
    upsert: false, contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("campaign-media").getPublicUrl(path);
  return data.publicUrl;
}

export async function getCurrentUserProfile() {
  if (!supabaseConfigured || !supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return { user, profile: data };
}

export async function isAdmin(userId: string): Promise<boolean> {
  if (!supabaseConfigured || !supabase) return false;
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  return Boolean(data);
}
