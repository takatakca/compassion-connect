import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cad } from "@/lib/format";

export const Route = createFileRoute("/dashboard/")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Welcome back</h1>
      <p className="text-muted-foreground">Here's what's happening with your fundraisers.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total raised", cad(0)],
          ["Active fundraisers", "0"],
          ["Donations received", "0"],
          ["Campaign views", "0"],
        ].map(([l, v]) => (
          <Card key={l} className="p-4"><div className="text-xs text-muted-foreground">{l}</div><div className="mt-1 text-2xl font-bold">{v}</div></Card>
        ))}
      </div>
      <div className="mt-8 rounded-xl border p-8 text-center">
        <h2 className="text-lg font-semibold">No fundraisers yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">Start your first fundraiser in just a few minutes.</p>
        <Button asChild className="mt-4"><Link to="/start">Start a fundraiser</Link></Button>
      </div>
      <div className="mt-6 rounded-xl border p-4 text-sm">
        <strong>Verification status:</strong> <span className="text-muted-foreground">Not started — required before withdrawing funds.</span>
      </div>
    </div>
  ),
});
