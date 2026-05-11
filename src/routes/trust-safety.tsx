import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/trust-safety")({
  head: () => ({ meta: [{ title: "Trust & Safety — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">Trust & Safety</h1>
      <p className="mt-4 text-lg text-muted-foreground">Your safety, and the safety of every donor and beneficiary, is our top priority.</p>
      <div className="mt-8 grid gap-4">
        {[
          ["Verified organizers", "We verify the identity of every organizer before funds are released."],
          ["Encrypted donations", "All payments are processed through PCI-compliant payment infrastructure."],
          ["Transparent fees", "We show you exactly what comes out of every donation. No hidden charges."],
          ["Refund support", "If something isn't right, our team is here to help donors and beneficiaries alike."],
          ["24/7 trust team", "Real Canadian humans review reports and respond quickly."],
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border p-5">
            <div className="font-semibold">{t}</div>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </div>
    </div>
  ),
});
