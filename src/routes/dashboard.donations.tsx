import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/dashboard/donations")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Donations received</h1>
      <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No donations yet.</div>
    </div>
  ),
});
