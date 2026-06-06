import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { stripe, stripeConfigured, APP_URL } from "./stripe.server";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { requireAdmin } from "./auth.server";

const CheckoutInput = z.object({
  campaign_id: z.string().uuid(),
  amount: z.number().min(1).max(100000),
  platform_tip: z.number().min(0).max(100000).default(0),
  donor_name: z.string().trim().min(1).max(120),
  donor_email: z.string().trim().email().max(255),
  message: z.string().trim().max(1000).optional().default(""),
  anonymous: z.boolean().default(false),
});

export const createDonationCheckout = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => CheckoutInput.parse(d))
  .handler(async ({ data }) => {
    if (!stripeConfigured || !stripe) {
      return { ok: false as const, error: "Payments are not configured. Set STRIPE_SECRET_KEY on the server." };
    }
    if (!supabaseAdminConfigured || !supabaseAdmin) {
      return { ok: false as const, error: "Database is not configured on the server (SUPABASE_SERVICE_ROLE_KEY)." };
    }

    // Validate campaign exists and is active; also enforce honeypot/gates
    const { data: c, error } = await supabaseAdmin
      .from("campaigns")
      .select("id,title,status,cover_image_url,organizer_id")
      .eq("id", data.campaign_id)
      .maybeSingle();
    if (error || !c) return { ok: false as const, error: "Campaign not found." };
    if (c.status !== "active") return { ok: false as const, error: "This fundraiser is not accepting donations." };
    if (data.amount < 1 || data.amount > 100000) return { ok: false as const, error: "Invalid amount." };
    if (c.organizer_id) {
      const { data: org } = await supabaseAdmin.from("profiles").select("suspended").eq("id", c.organizer_id).maybeSingle();
      if (org?.suspended) return { ok: false as const, error: "This fundraiser is temporarily unavailable." };
    }

    const lineItems: { price_data: any; quantity: number }[] = [
      {
        price_data: {
          currency: "cad",
          unit_amount: Math.round(data.amount * 100),
          product_data: {
            name: `Donation — ${c.title}`,
            images: c.cover_image_url ? [c.cover_image_url] : undefined,
          },
        },
        quantity: 1,
      },
    ];
    if (data.platform_tip > 0) {
      lineItems.push({
        price_data: {
          currency: "cad",
          unit_amount: Math.round(data.platform_tip * 100),
          product_data: { name: "Platform tip — REVERS CANADA" },
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: data.donor_email,
      line_items: lineItems,
      success_url: `${APP_URL}/donation/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${APP_URL}/donation/cancel?campaign_id=${c.id}`,
      metadata: {
        campaign_id: c.id,
        donor_name: data.donor_name,
        donor_email: data.donor_email,
        amount: String(data.amount),
        platform_tip: String(data.platform_tip),
        message: data.message ?? "",
        anonymous: data.anonymous ? "1" : "0",
      },
    });

    return { ok: true as const, url: session.url, session_id: session.id };
  });

const SessionInput = z.object({ session_id: z.string().min(1) });

export const getDonationBySession = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SessionInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) {
      return { ok: false as const, error: "Server not configured." };
    }
    // Look up donation by checkout session id
    const { data: donation } = await supabaseAdmin
      .from("donations")
      .select("id,amount,platform_tip,donor_name,donor_email,anonymous,message,payment_status,created_at,campaign_id,receipt_number,stripe_fee,net_amount")
      .eq("stripe_checkout_session_id", data.session_id)
      .maybeSingle();

    let campaign = null as null | { id: string; title: string };
    if (donation) {
      const { data: c } = await supabaseAdmin.from("campaigns").select("id,title").eq("id", donation.campaign_id).maybeSingle();
      campaign = c ?? null;
    }
    return { ok: true as const, donation, campaign };
  });

const CampaignDonationsInput = z.object({
  campaign_id: z.string().uuid(),
  limit: z.number().min(1).max(100).default(20),
  offset: z.number().min(0).default(0),
});

export const getCampaignDonations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => CampaignDonationsInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) return { donations: [], total: 0 };
    const { data: rows, count } = await supabaseAdmin
      .from("donations")
      .select("id,amount,donor_name,anonymous,message,created_at", { count: "exact" })
      .eq("campaign_id", data.campaign_id)
      .eq("payment_status", "succeeded")
      .order("created_at", { ascending: false })
      .range(data.offset, data.offset + data.limit - 1);
    return { donations: rows ?? [], total: count ?? 0 };
  });

const OrganizerDonationsInput = z.object({ organizer_id: z.string().uuid() });

export const getOrganizerDonations = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => OrganizerDonationsInput.parse(d))
  .handler(async ({ data }) => {
    if (!supabaseAdminConfigured || !supabaseAdmin) return { donations: [], total_amount: 0 };
    const { data: campaigns } = await supabaseAdmin
      .from("campaigns").select("id,title").eq("organizer_id", data.organizer_id);
    const ids = (campaigns ?? []).map((c) => c.id);
    if (ids.length === 0) return { donations: [], total_amount: 0 };
    const { data: rows } = await supabaseAdmin
      .from("donations")
      .select("id,campaign_id,amount,donor_name,donor_email,message,anonymous,payment_status,created_at")
      .in("campaign_id", ids)
      .eq("payment_status", "succeeded")
      .order("created_at", { ascending: false })
      .limit(500);
    const map = new Map(campaigns!.map((c) => [c.id, c.title]));
    const donations = (rows ?? []).map((r) => ({ ...r, campaign_title: map.get(r.campaign_id) ?? "" }));
    const total = donations.reduce((s, d) => s + Number(d.amount || 0), 0);
    return { donations, total_amount: total };
  });

export const getAllDonations = createServerFn({ method: "POST" }).handler(async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { donations: [] as any[], error: guard.error };
  if (!supabaseAdminConfigured || !supabaseAdmin) return { donations: [] as any[] };
  const { data: rows } = await supabaseAdmin
    .from("donations")
    .select("id,campaign_id,amount,platform_tip,stripe_fee,net_amount,donor_name,donor_email,payment_status,stripe_payment_intent_id,stripe_checkout_session_id,receipt_number,created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  return { donations: rows ?? [] };
});
