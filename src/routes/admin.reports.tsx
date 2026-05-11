import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/reports")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Reports</h1>
      <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No open reports.</div>
    </div>
  ),
});
