import { createFileRoute, Link } from "@tanstack/react-router";
import { Shield, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/donor-protection")({
  head: () => ({ meta: [
    { title: "Donor Protection — REVERS CANADA" },
    { name: "description", content: "How REVERS CANADA protects donors. Verified organizers, encrypted payments, and a case-by-case refund policy." },
    { property: "og:title", content: "Donor Protection — REVERS CANADA" },
    { property: "og:description", content: "Donor protection on REVERS CANADA." },
  ] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Shield className="h-10 w-10 text-primary" />
      <h1 className="mt-3 text-4xl font-bold">Donor Protection</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        We work hard so you can give with confidence. Here is what we do to protect your donation.
      </p>
      <ul className="mt-8 grid gap-3">
        {[
          "Organizer identity is verified before funds are released.",
          "All payments are processed by Stripe with PCI-DSS Level 1 security.",
          "Suspicious activity is investigated by our trust team.",
          "Keep the payment reference. This platform does not issue official donation receipts for tax purposes.",
          "Confirmed fraud is eligible for refund.",
        ].map((t) => (
          <li key={t} className="flex items-start gap-2 rounded-lg border p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" /> <span>{t}</span>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-muted-foreground">
        Need help? <Link className="text-primary underline" to="/help">Contact our support team</Link>.
      </p>
    </div>
  ),
});
