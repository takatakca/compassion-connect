import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/dashboard/withdrawals")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Withdrawals</h1>
      <p className="text-muted-foreground">Request payouts to your Canadian bank account.</p>
      <div className="mt-6 rounded-xl border p-10 text-center">
        <p className="text-muted-foreground">Verification required before requesting a withdrawal.</p>
        <Button className="mt-4" disabled>Request withdrawal (coming soon)</Button>
      </div>
    </div>
  ),
});
