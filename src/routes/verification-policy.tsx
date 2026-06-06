import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/verification-policy")({
  head: () => ({ meta: [{ title: "Verification policy — REVERS CANADA" }, { name: "description", content: "Identity, beneficiary, and payout verification requirements." }] }),
  component: () => (
    <article className="prose dark:prose-invert mx-auto max-w-3xl px-4 py-16">
      <h1>Verification policy</h1>
      <p>To withdraw funds raised on REVERS CANADA, organizers must complete identity verification. Additional verification may be required depending on the campaign type.</p>
      <h2>Required documents</h2>
      <ul>
        <li>Government-issued photo ID</li>
        <li>Proof of address</li>
        <li>Bank confirmation (void cheque or letter)</li>
        <li>If raising for someone else: signed consent letter from the beneficiary</li>
      </ul>
      <h2>Timelines</h2>
      <p>Most verifications are reviewed within 2–5 business days. Withdrawals require identity and payout verification.</p>
    </article>
  ),
});
