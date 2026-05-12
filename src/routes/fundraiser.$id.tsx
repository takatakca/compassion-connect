import { createFileRoute, Link } from "@tanstack/react-router";
import { cad, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Heart, MapPin, Share2, Flag, Calendar } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getCampaignById, getCampaignUpdates } from "@/lib/campaigns";
import { useAuth } from "@/hooks/use-auth";
import type { Campaign, CampaignUpdate } from "@/lib/types";
import { PLACEHOLDER_COVER } from "@/lib/types";

export const Route = createFileRoute("/fundraiser/$id")({
  head: ({ params }) => ({
    meta: [{ title: `Fundraiser — REVERS CANADA` }, { name: "description", content: `Support fundraiser ${params.id}` }],
  }),
  component: CampaignDetail,
});

function CampaignDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const [c, setC] = useState<Campaign | null>(null);
  const [updates, setUpdates] = useState<CampaignUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("50");

  useEffect(() => {
    setLoading(true);
    Promise.all([getCampaignById(id), getCampaignUpdates(id)]).then(([camp, ups]) => {
      setC(camp); setUpdates(ups); setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">Loading…</div>;

  if (!c) return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Fundraiser not found</h1>
      <Button asChild className="mt-4"><Link to="/browse">Browse fundraisers</Link></Button>
    </div>
  );

  const isOrganizer = user && c.organizer_id === user.id;
  const isPublic = c.status === "active" || c.status === "completed";
  if (!isPublic && !isOrganizer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Not available</h1>
        <p className="mt-2 text-muted-foreground">This fundraiser is currently {c.status} and not publicly visible.</p>
        <Button asChild className="mt-4"><Link to="/browse">Browse fundraisers</Link></Button>
      </div>
    );
  }

  const p = pct(c.raised_amount, c.goal_amount);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {!isPublic && (
        <div className="mb-4 rounded-md border border-amber-500/50 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-900/20 dark:text-amber-200">
          Status: <strong>{c.status}</strong> — only you and admins can see this page.
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="aspect-video overflow-hidden rounded-2xl bg-muted">
            <img src={c.cover_image_url || PLACEHOLDER_COVER} alt={c.title} className="h-full w-full object-cover" />
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs">
            <span className="rounded-full bg-accent px-3 py-1 font-medium">{c.category}</span>
            {c.urgency !== "normal" && (
              <span className="rounded-full bg-primary/10 px-3 py-1 font-medium text-primary">
                {c.urgency === "critical" ? "Critical" : "Urgent"}
              </span>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-bold md:text-4xl">{c.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{c.city}, {c.province}</span>
            <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />Started {new Date(c.created_at).toLocaleDateString("en-CA")}</span>
            {c.organizer_name && <span>Organized by <strong className="text-foreground">{c.organizer_name}</strong></span>}
          </div>

          <article className="prose prose-slate mt-8 max-w-none whitespace-pre-line text-base leading-relaxed">
            {c.story}
          </article>

          <Section title="Updates">
            {updates.length === 0 ? (
              <p className="text-sm text-muted-foreground">No updates yet. Check back soon for news from the organizer.</p>
            ) : (
              <ul className="space-y-4">
                {updates.map((u) => (
                  <li key={u.id} className="rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{u.title}</h3>
                      <span className="text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-CA")}</span>
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{u.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied"); }}>
              <Share2 className="h-4 w-4" /> Share
            </Button>
            <Button variant="ghost"><Flag className="h-4 w-4" /> Report fundraiser</Button>
            {isOrganizer && (
              <Button asChild variant="outline">
                <Link to="/dashboard/campaigns/$id/edit" params={{ id: c.id }}>Edit</Link>
              </Button>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border bg-card p-6 shadow-sm">
            <div className="text-3xl font-bold">{cad(c.raised_amount)}</div>
            <div className="text-sm text-muted-foreground">raised of {cad(c.goal_amount)} goal</div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary" style={{ width: `${p}%` }} />
            </div>
            <div className="mt-2 text-xs text-muted-foreground">{c.donation_count} donations · {p}% funded</div>

            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {["25", "50", "100"].map((v) => (
                  <Button key={v} variant={amount === v ? "default" : "outline"} onClick={() => setAmount(v)}>
                    {cad(Number(v))}
                  </Button>
                ))}
              </div>
              <Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Custom (CAD)" />
              <Button className="w-full" size="lg" onClick={() => toast.info("Stripe checkout coming in Phase 3")}>
                <Heart className="h-4 w-4" fill="currentColor" /> Donate {cad(Number(amount) || 0)}
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                Secure payments. Optional platform tip at checkout.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-10">
      <h2 className="mb-3 text-xl font-semibold">{title}</h2>
      {children}
    </div>
  );
}
