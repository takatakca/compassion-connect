import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, CheckCircle2, FileSearch, BadgeCheck, AlertTriangle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/trust-safety")({
  head: () => ({ meta: [
    { title: "Trust & Safety — REVERS CANADA" },
    { name: "description", content: "How REVERS CANADA protects donors, organizers, and beneficiaries — verification, reviews, refunds, and safety guarantee." },
    { property: "og:title", content: "Trust & Safety — REVERS CANADA" },
    { property: "og:description", content: "Donor protection, organizer verification, refunds, fraud prevention." },
  ] }),
  component: Page,
});

function Page() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].trust;
  const icons = [BadgeCheck, Shield, FileSearch, CheckCircle2, AlertTriangle, Shield];
  const sections = c.sections.map(([title, body], i) => ({ icon: icons[i] ?? Shield, title, body }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-16" lang={uiLang}>
      <div className="flex items-center gap-3">
        <Shield className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold">{c.title}</h1>
      </div>
      <p className="mt-3 text-lg text-muted-foreground">{c.lead}</p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {sections.map((s) => (
          <div key={s.title} className="rounded-2xl border bg-card p-5">
            <s.icon className="h-6 w-6 text-primary" />
            <h2 className="mt-3 text-lg font-semibold">{s.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border bg-secondary p-6 text-secondary-foreground">
        <h2 className="text-xl font-bold">{c.guaranteeTitle}</h2>
        <p className="mt-2 text-sm">{c.guarantee}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/donor-protection" className="text-sm font-semibold underline">{c.linkDonor}</Link>
          <Link to="/refund-policy" className="text-sm font-semibold underline">{c.linkRefund}</Link>
          <Link to="/community-guidelines" className="text-sm font-semibold underline">{c.linkGuidelines}</Link>
        </div>
      </div>
    </div>
  );
}
