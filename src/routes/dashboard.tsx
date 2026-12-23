import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Heart, Banknote, Wallet, BadgeCheck, Bell, ShieldCheck, Lock } from "lucide-react";
import { AuthGate } from "@/components/AuthGate";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY } from "@/lib/copy/dashboard";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — REVERS CANADA" }] }),
  component: DashboardLayout,
});

function DashboardLayout() {
  const { uiLang } = useI18n();
  const n = DASHBOARD_COPY[uiLang].nav;
  const items = [
    { to: "/dashboard", label: n.overview, icon: LayoutDashboard },
    { to: "/dashboard/campaigns", label: n.campaigns, icon: Heart },
    { to: "/dashboard/donations", label: n.donations, icon: Banknote },
    { to: "/dashboard/withdrawals", label: n.withdrawals, icon: Wallet },
    { to: "/dashboard/verification", label: n.verification, icon: BadgeCheck },
    { to: "/dashboard/security", label: n.security, icon: ShieldCheck },
    { to: "/dashboard/payout-security", label: n.payoutSecurity, icon: Lock },
    { to: "/dashboard/notifications", label: n.notifications, icon: Bell },
  ] as const;
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[220px_1fr]">
      <aside>
        <nav className="flex flex-col gap-1">
          {items.map((i) => (
            <Link key={i.to} to={i.to}
              activeOptions={{ exact: i.to === "/dashboard" }}
              activeProps={{ className: "bg-accent text-accent-foreground" }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent">
              <i.icon className="h-4 w-4" /> {i.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div><AuthGate><Outlet /></AuthGate></div>
    </div>
  );
}
