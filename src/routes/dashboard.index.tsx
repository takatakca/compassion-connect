import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cad } from "@/lib/format";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { getMyCampaigns } from "@/lib/campaigns";
import type { Campaign } from "@/lib/types";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY } from "@/lib/copy/dashboard";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardOverview,
});

function DashboardOverview() {
  const { user } = useAuth();
  const { uiLang } = useI18n();
  const o = DASHBOARD_COPY[uiLang].overview;
  const [items, setItems] = useState<Campaign[]>([]);
  useEffect(() => {
    if (user) getMyCampaigns(user.id).then(setItems);
  }, [user]);

  const totalRaised = items.reduce((s, c) => s + Number(c.raised_amount || 0), 0);
  const active = items.filter((c) => c.status === "active").length;
  const pending = items.filter((c) => c.status === "pending").length;
  const donations = items.reduce((s, c) => s + (c.donation_count || 0), 0);

  return (
    <div>
      <h1 className="text-2xl font-bold">{o.welcome}</h1>
      <p className="text-muted-foreground">{o.sub}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          [o.totalRaised, cad(totalRaised)],
          [o.active, String(active)],
          [o.pending, String(pending)],
          [o.donations, String(donations)],
        ].map(([l, v]) => (
          <Card key={l} className="p-4">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="mt-1 text-2xl font-bold">{v}</div>
          </Card>
        ))}
      </div>
      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border p-8 text-center">
          <h2 className="text-lg font-semibold">{o.emptyTitle}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{o.emptyText}</p>
          <Button asChild className="mt-4"><Link to="/start">{o.start}</Link></Button>
        </div>
      ) : (
        <div className="mt-8 flex justify-end">
          <Button asChild><Link to="/dashboard/campaigns">{o.viewMine}</Link></Button>
        </div>
      )}
      <div className="mt-6 rounded-xl border p-4 text-sm">
        <strong>{o.verification}</strong>{" "}
        <span className="text-muted-foreground">{o.verificationText}</span>{" "}
        <Link to="/dashboard/verification" className="underline">{o.verificationLink}</Link>
      </div>
    </div>
  );
}
