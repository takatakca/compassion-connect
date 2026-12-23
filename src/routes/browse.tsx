import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CampaignCard } from "@/components/CampaignCard";
import { CATEGORIES, PROVINCES, type Campaign } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { getCampaigns } from "@/lib/campaigns";
import { supabaseConfigured } from "@/lib/supabase";
import { useI18n } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";
import { categoryLabel } from "@/lib/copy/home";

type SearchParams = { q?: string; category?: string; province?: string; sort?: string };

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    q: typeof s.q === "string" ? s.q : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    province: typeof s.province === "string" ? s.province : undefined,
    sort: typeof s.sort === "string" ? s.sort : "newest",
  }),
  head: () => ({ meta: [{ title: "Browse fundraisers — REVERS CANADA" }] }),
  component: BrowsePage,
});

function BrowsePage() {
  const { uiLang } = useI18n();
  const b = PUBLIC_COPY[uiLang].browse;
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [q, setQ] = useState(search.q ?? "");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCampaigns({ status: "public" }).then((c) => { setCampaigns(c); setLoading(false); });
  }, []);

  const filtered = useMemo(() => {
    let list = [...campaigns];
    if (search.q) {
      const n = search.q.toLowerCase();
      list = list.filter((c) =>
        c.title.toLowerCase().includes(n) ||
        c.story?.toLowerCase().includes(n) ||
        c.city?.toLowerCase().includes(n) ||
        c.province?.toLowerCase().includes(n) ||
        c.category?.toLowerCase().includes(n),
      );
    }
    if (search.category) list = list.filter((c) => c.category === search.category);
    if (search.province) list = list.filter((c) => c.province === search.province);
    switch (search.sort) {
      case "most_funded": list.sort((a, b) => b.raised_amount - a.raised_amount); break;
      case "urgent":
        list.sort((a, b) => {
          const s = (u: string) => (u === "critical" ? 2 : u === "urgent" ? 1 : 0);
          return s(b.urgency) - s(a.urgency);
        }); break;
      case "closest_to_goal":
        list.sort((a, b) => b.raised_amount / b.goal_amount - a.raised_amount / a.goal_amount); break;
      default:
        list.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    }
    return list;
  }, [search, campaigns]);

  const update = (patch: Partial<SearchParams>) =>
    navigate({ search: { ...search, ...patch } as never });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-bold">{b.title}</h1>
      <p className="mt-1 text-muted-foreground">{loading ? b.loading : `${filtered.length} ${b.count}`}</p>
      {!supabaseConfigured && (
        <p role="status" className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
          {b.demo}
        </p>
      )}

      <div className="mt-6 grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-[1fr_auto_auto_auto_auto]">
        <form onSubmit={(e) => { e.preventDefault(); update({ q }); }} className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} aria-label={b.searchPh} placeholder={b.searchPh} className="pl-9" />
        </form>
        <select className="rounded-md border bg-background px-3 text-sm" aria-label={b.allCategories} value={search.category ?? ""}
          onChange={(e) => update({ category: e.target.value || undefined })}>
          <option value="">{b.allCategories}</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c, uiLang).name}</option>)}
        </select>
        <select className="rounded-md border bg-background px-3 text-sm" aria-label={b.allProvinces} value={search.province ?? ""}
          onChange={(e) => update({ province: e.target.value || undefined })}>
          <option value="">{b.allProvinces}</option>
          {PROVINCES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="rounded-md border bg-background px-3 text-sm" aria-label={b.sortLabel} value={search.sort ?? "newest"}
          onChange={(e) => update({ sort: e.target.value })}>
          <option value="newest">{b.newest}</option>
          <option value="most_funded">{b.mostFunded}</option>
          <option value="urgent">{b.urgent}</option>
          <option value="closest_to_goal">{b.closest}</option>
        </select>
        <Button variant="outline" onClick={() => { setQ(""); navigate({ search: {} as never }); }}>{b.reset}</Button>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => <CampaignCard key={c.id} c={c} />)}
        {!loading && filtered.length === 0 && (
          <div className="col-span-full py-20 text-center text-muted-foreground">
            {b.empty}
          </div>
        )}
      </div>
    </div>
  );
}
