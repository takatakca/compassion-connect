import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/dashboard/campaigns")({
  component: () => (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My fundraisers</h1>
        <Button asChild><Link to="/start">New fundraiser</Link></Button>
      </div>
      <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">
        You don't have any fundraisers yet. Edit, post updates and share once you create one.
      </div>
    </div>
  ),
});
