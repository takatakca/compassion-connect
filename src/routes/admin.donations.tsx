import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/donations")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Donations</h1>
      <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">All donations across the platform will show here once Stripe is wired in Phase 3.</div>
    </div>
  ),
});
