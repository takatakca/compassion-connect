import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, CheckCircle2, FileSearch, BadgeCheck, AlertTriangle } from "lucide-react";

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
  const sections = [
    { icon: BadgeCheck, title: "Organizer verification", body: "Every organizer must verify their identity (and beneficiary relationship when applicable) before any funds can be withdrawn." },
    { icon: Shield, title: "Donor protection", body: "Every donation is processed by Stripe with bank-grade encryption. Donors receive an email receipt and a unique reference number." },
    { icon: FileSearch, title: "Report a fundraiser", body: "Every public fundraiser has a Report button. Concerns are reviewed by our trust team within 1–3 business days." },
    { icon: CheckCircle2, title: "How funds are reviewed", body: "Withdrawal requests are reviewed for legitimacy, identity, and beneficiary intent before being approved and paid out." },
    { icon: AlertTriangle, title: "Refund policy", body: "Refunds are reviewed on a case-by-case basis. Confirmed fraud is fully refundable where possible." },
    { icon: Shield, title: "Fraud prevention", body: "We combine automated risk signals with human review. Suspicious accounts are suspended pending investigation." },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <div className="flex items-center gap-3">
        <Shield className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold">Trust & Safety</h1>
      </div>
      <p className="mt-3 text-lg text-muted-foreground">
        Your safety, and the safety of every donor and beneficiary on REVERS CANADA, is our highest priority.
      </p>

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
        <h2 className="text-xl font-bold">Our REVERS Safety Guarantee</h2>
        <p className="mt-2 text-sm">
          If a donation made on REVERS CANADA is later determined to be fraudulent, our trust team will work to issue a refund where possible.
          This commitment is part of our promise to keep Canadian fundraising trustworthy.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/donor-protection" className="text-sm font-semibold underline">Donor protection →</Link>
          <Link to="/refund-policy" className="text-sm font-semibold underline">Refund policy →</Link>
          <Link to="/community-guidelines" className="text-sm font-semibold underline">Community guidelines →</Link>
        </div>
      </div>
    </div>
  );
}
