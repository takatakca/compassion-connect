import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 prose prose-slate">
      <h1>Terms of Service</h1>
      <p>By using REVERS CANADA you agree to these terms. This is a placeholder document. Replace with reviewed legal copy before public launch.</p>
      <h2>Eligibility</h2><p>You must be 18+ and a Canadian resident to start a fundraiser.</p>
      <h2>Acceptable use</h2><p>Fundraisers must be truthful, lawful, and respectful.</p>
      <h2>Fees</h2><p>REVERS CANADA charges no platform fee. Payment processing fees and any optional tip are shown before you pay.</p>
      <h2>Payouts</h2><p>Subject to identity verification and applicable Canadian law.</p>
    </div>
  ),
});
