import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/users")({
  component: () => (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">User management connects once Supabase auth has signed-up users.</div>
    </div>
  ),
});
