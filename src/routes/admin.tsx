import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Shield, Heart, Banknote, Flag, Users, BadgeCheck, Settings, Undo2, AlertOctagon } from "lucide-react";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useAuth } from "@/hooks/use-auth";
import { supabaseConfigured } from "@/lib/supabase";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — REVERS CANADA" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: roleLoading } = useIsAdmin();

  if (supabaseConfigured) {
    if (authLoading || roleLoading) {
      return <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">Checking permissions…</div>;
    }
    if (!user) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Sign in required</h1>
          <p className="mt-2 text-muted-foreground">You must be signed in as an admin.</p>
          <Link to="/login" className="mt-4 inline-block text-primary underline">Sign in</Link>
        </div>
      );
    }
    if (!isAdmin) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Forbidden</h1>
          <p className="mt-2 text-muted-foreground">Your account does not have the admin role.</p>
        </div>
      );
    }
  }

  const items = [
    { to: "/admin", label: "Overview", icon: Shield },
    { to: "/admin/campaigns", label: "Campaigns", icon: Heart },
    { to: "/admin/donations", label: "Donations", icon: Banknote },
    { to: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
    { to: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
    { to: "/admin/reports", label: "Reports", icon: Flag },
    { to: "/admin/refunds", label: "Refunds", icon: Undo2 },
    { to: "/admin/fraud", label: "Fraud", icon: AlertOctagon },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ] as const;
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
      <aside>
        <div className="mb-3 px-3 text-xs font-bold uppercase text-muted-foreground">Admin</div>
        <nav className="flex flex-col gap-1">
          {items.map((i) => (
            <Link key={i.to} to={i.to}
              activeOptions={{ exact: i.to === "/admin" }}
              activeProps={{ className: "bg-accent text-accent-foreground" }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent">
              <i.icon className="h-4 w-4" /> {i.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div><Outlet /></div>
    </div>
  );
}
