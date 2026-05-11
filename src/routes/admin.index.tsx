import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { cad } from "@/lib/format";
import { SEED_CAMPAIGNS } from "@/lib/seed-data";

export const Route = createFileRoute("/admin/")({
  component: () => {
    const total = SEED_CAMPAIGNS.length;
    const raised = SEED_CAMPAIGNS.reduce((s, c) => s + c.raised_amount, 0);
    const donations = SEED_CAMPAIGNS.reduce((s, c) => s + c.donation_count, 0);
    const stats = [
      ["Total campaigns", total],
      ["Active", SEED_CAMPAIGNS.filter((c) => c.status === "active").length],
      ["Pending", 0],
      ["Suspended", 0],
      ["Total donations", donations],
      ["Total raised", cad(raised)],
      ["Reported", 0],
      ["Users", "—"],
    ] as const;
    return (
      <div>
        <h1 className="text-2xl font-bold">Platform overview</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([l, v]) => (
            <Card key={l} className="p-4">
              <div className="text-xs text-muted-foreground">{l}</div>
              <div className="mt-1 text-2xl font-bold">{v}</div>
            </Card>
          ))}
        </div>
      </div>
    );
  },
});
