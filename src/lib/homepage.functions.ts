import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "./supabase-admin.server";
import type { Campaign } from "./types";
import { PUBLIC_CAMPAIGN_COLUMNS } from "./public-campaign";

type HomeBuckets = {
  featured: Campaign[];
  trending: Campaign[];
  urgent: Campaign[];
  recent: Campaign[];
  configured: boolean;
};

export const getHomepageCampaigns = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeBuckets> => {
    if (!supabaseAdmin) {
      return { featured: [], trending: [], urgent: [], recent: [], configured: false };
    }

    // Featured
    const { data: featured } = await supabaseAdmin
      .from("campaigns")
      .select(PUBLIC_CAMPAIGN_COLUMNS)
      .eq("status", "active")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .limit(3);

    // Recent active
    const { data: recent } = await supabaseAdmin
      .from("campaigns")
      .select(PUBLIC_CAMPAIGN_COLUMNS)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(6);

    // Urgent: critical urgency OR deadline within 14 days
    const in14 = new Date();
    in14.setDate(in14.getDate() + 14);
    const { data: urgent } = await supabaseAdmin
      .from("campaigns")
      .select(PUBLIC_CAMPAIGN_COLUMNS)
      .eq("status", "active")
      .or(`urgency.eq.critical,deadline.lte.${in14.toISOString().slice(0, 10)}`)
      .order("created_at", { ascending: false })
      .limit(6);

    // Trending: most donations in last 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const { data: recentDonations } = await supabaseAdmin
      .from("donations")
      .select("campaign_id")
      .eq("payment_status", "succeeded")
      .gte("created_at", weekAgo.toISOString());
    const counts = new Map<string, number>();
    for (const d of recentDonations ?? []) {
      const id = (d as { campaign_id: string }).campaign_id;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    const topIds = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id]) => id);
    let trending: Campaign[] = [];
    if (topIds.length) {
      const { data: t } = await supabaseAdmin
        .from("campaigns")
        .select(PUBLIC_CAMPAIGN_COLUMNS)
        .in("id", topIds)
        .eq("status", "active");
      const order = new Map(topIds.map((id, i) => [id, i]));
      trending = ((t ?? []) as unknown as Campaign[]).sort(
        (a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999),
      );
    }

    return {
      featured: (featured ?? []) as unknown as Campaign[],
      trending,
      urgent: (urgent ?? []) as unknown as Campaign[],
      recent: (recent ?? []) as unknown as Campaign[],
      configured: true,
    };
  },
);
