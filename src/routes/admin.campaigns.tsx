import { createFileRoute } from "@tanstack/react-router";
import { SEED_CAMPAIGNS } from "@/lib/seed-data";
import { cad, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/campaigns")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Campaigns</h1>
      <div className="mt-6 overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr>
            <th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Raised</th><th className="p-3">%</th><th className="p-3">Actions</th>
          </tr></thead>
          <tbody>
            {SEED_CAMPAIGNS.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3">{c.title}</td>
                <td className="p-3"><span className="rounded bg-success/10 px-2 py-0.5 text-xs text-success">{c.status}</span></td>
                <td className="p-3">{cad(c.raised_amount)}</td>
                <td className="p-3">{pct(c.raised_amount, c.goal_amount)}%</td>
                <td className="p-3 space-x-1">
                  <Button size="sm" variant="outline">Approve</Button>
                  <Button size="sm" variant="outline">Suspend</Button>
                  <Button size="sm" variant="ghost">Feature</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ),
});
