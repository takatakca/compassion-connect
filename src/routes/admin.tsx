import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Shield, Heart, Banknote, Flag, Users } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — REVERS CANADA" }] }),
  component: () => {
    const items = [
      { to: "/admin", label: "Overview", icon: Shield },
      { to: "/admin/campaigns", label: "Campaigns", icon: Heart },
      { to: "/admin/donations", label: "Donations", icon: Banknote },
      { to: "/admin/withdrawals", label: "Withdrawals", icon: Banknote },
      { to: "/admin/reports", label: "Reports", icon: Flag },
      { to: "/admin/users", label: "Users", icon: Users },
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
  },
});
