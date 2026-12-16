import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getMyCampaigns } from "@/lib/campaigns";
import { listPendingFundraiserConsents } from "@/lib/consent.functions";
import { PendingFundraiserConsent } from "@/components/PendingFundraiserConsent";
import { useServerFn } from "@tanstack/react-start";
import type { Campaign } from "@/lib/types";
import { cad, pct } from "@/lib/format";
import { toast } from "sonner";
import { Edit, Eye, MessageSquarePlus, Share2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY } from "@/lib/copy/dashboard";
import { categoryLabel } from "@/lib/copy/home";

export const Route = createFileRoute("/dashboard/campaigns/")({
  component: MyCampaigns,
});

function statusColor(s: string) {
  return s === "active" ? "bg-success/10 text-success"
    : s === "pending" ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
    : s === "draft" ? "bg-muted text-muted-foreground"
    : s === "suspended" ? "bg-destructive/10 text-destructive"
    : "bg-accent text-accent-foreground";
}

function MyCampaigns() {
  const { user } = useAuth();
  const { uiLang } = useI18n();
  const d = DASHBOARD_COPY[uiLang];
  const m = d.campaigns;
  const listMissingConsents = useServerFn(listPendingFundraiserConsents);
  const [missingConsents, setMissingConsents] = useState<string[]>([]);
  const [items, setItems] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    if (!user) { setLoading(false); return; }
    Promise.all([getMyCampaigns(user.id), listMissingConsents({})])
      .then(([campaigns, pending]) => {
        if (cancelled) return;
        setItems(campaigns);
        setMissingConsents(pending.ids);
      })
      .catch(() => { if (!cancelled) toast.error(m.loadError); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{m.title}</h1>
        <Button asChild><Link to="/start">{m.create}</Link></Button>
      </div>
      {loading ? (
        <div className="mt-6 py-20 text-center text-sm text-muted-foreground">{m.loading}</div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">
          {m.empty}
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {items.map((c) => {
            const p = pct(c.raised_amount, c.goal_amount);
            return (
              <div key={c.id} className="rounded-xl border bg-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold">{c.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusColor(c.status)}`}>{d.status[c.status] ?? c.status}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">{categoryLabel(c.category, uiLang).name} · {c.city}, {c.province}</div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full bg-primary" style={{ width: `${p}%` }} />
                    </div>
                    <div className="mt-2 text-xs">
                      <strong>{cad(c.raised_amount)}</strong> {m.raisedOf} {cad(c.goal_amount)} · {p}%
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {c.status === "draft" ? (
                      <Button asChild size="sm"><Link to="/start" search={{ draft: c.id } as never}><Edit className="h-4 w-4" />{m.resume}</Link></Button>
                    ) : (
                      <>
                        <Button asChild size="sm" variant="outline"><Link to="/fundraiser/$id" params={{ id: c.id }}><Eye className="h-4 w-4" />{m.view}</Link></Button>
                        <Button asChild size="sm" variant="outline"><Link to="/dashboard/campaigns/$id/edit" params={{ id: c.id }}><Edit className="h-4 w-4" />{m.edit}</Link></Button>
                        <Button asChild size="sm" variant="outline"><Link to="/dashboard/campaigns/$id/updates" params={{ id: c.id }}><MessageSquarePlus className="h-4 w-4" />{m.update}</Link></Button>
                        <Button size="sm" variant="ghost" onClick={() => {
                          navigator.clipboard?.writeText(`${window.location.origin}/fundraiser/${c.id}`);
                          toast.success(m.copied);
                        }}><Share2 className="h-4 w-4" />{m.share}</Button>
                      </>
                    )}
                  </div>
                </div>
                {c.status === "pending" && missingConsents.includes(c.id) && (
                  <PendingFundraiserConsent
                    fundraiserId={c.id}
                    onAccepted={() => setMissingConsents((ids) => ids.filter((id) => id !== c.id))}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
