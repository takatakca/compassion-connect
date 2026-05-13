import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { z } from "zod";

export const Route = createFileRoute("/donation/cancel")({
  validateSearch: z.object({ campaign_id: z.string().optional() }),
  head: () => ({ meta: [{ title: "Donation cancelled — REVERS CANADA" }] }),
  component: CancelPage,
});

function CancelPage() {
  const { campaign_id } = useSearch({ from: "/donation/cancel" });
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">Donation cancelled</h1>
      <p className="mt-2 text-muted-foreground">No charge was made. You can try again any time.</p>
      <div className="mt-6 flex justify-center gap-3">
        {campaign_id ? (
          <Button asChild><Link to="/fundraiser/$id" params={{ id: campaign_id }}>Back to fundraiser</Link></Button>
        ) : (
          <Button asChild><Link to="/browse">Browse fundraisers</Link></Button>
        )}
      </div>
    </div>
  );
}
