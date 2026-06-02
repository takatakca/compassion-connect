import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listUsers, setUserRole, setUserSuspended } from "@/lib/admin.functions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/users")({ component: Page });

function Page() {
  const list = useServerFn(listUsers);
  const role = useServerFn(setUserRole);
  const sus = useServerFn(setUserSuspended);
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() { setLoading(true); const r = await list({ data: { q } }); setRows(r.rows); setLoading(false); }
  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  async function toggleRole(user_id: string, r: "admin" | "moderator", has: boolean) {
    const res = await role({ data: { user_id, role: r, grant: !has } });
    if (!res.ok) toast.error(res.error || "Failed"); else { toast.success("Role updated"); refresh(); }
  }
  async function toggleSus(user_id: string, suspended: boolean) {
    const res = await sus({ data: { user_id, suspended: !suspended } });
    if (!res.ok) toast.error(res.error || "Failed"); else { toast.success("Updated"); refresh(); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Users</h1>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); refresh(); }}>
        <Input placeholder="Search name or email" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-sm" />
        <Button type="submit" variant="outline">Search</Button>
      </form>
      {loading ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">No users.</div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground"><tr>
              <th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Phone</th>
              <th className="p-3">Roles</th><th className="p-3">Status</th><th className="p-3">Joined</th><th className="p-3">Actions</th>
            </tr></thead>
            <tbody>
              {rows.map((u) => {
                const isAdmin = u.roles?.includes("admin");
                const isMod = u.roles?.includes("moderator");
                return (
                  <tr key={u.id} className="border-t">
                    <td className="p-3">{u.full_name || "—"}</td>
                    <td className="p-3">{u.email}</td>
                    <td className="p-3 text-muted-foreground">{u.phone || "—"}</td>
                    <td className="p-3"><span className="text-xs">{u.roles?.join(", ")}</span></td>
                    <td className="p-3">
                      {u.suspended && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-900">Suspended</span>}
                      {u.verified && <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-900">Verified</span>}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-CA")}</td>
                    <td className="space-x-1 p-3">
                      <Button size="sm" variant="outline" onClick={() => toggleRole(u.id, "admin", isAdmin)}>{isAdmin ? "Revoke admin" : "Make admin"}</Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleRole(u.id, "moderator", isMod)}>{isMod ? "Revoke mod" : "Make mod"}</Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleSus(u.id, u.suspended)}>{u.suspended ? "Unsuspend" : "Suspend"}</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs text-muted-foreground">All actions are recorded to the admin audit log.</p>
    </div>
  );
}
