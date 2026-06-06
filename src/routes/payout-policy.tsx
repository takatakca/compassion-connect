import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/payout-policy")({
  head: () => ({ meta: [{ title: "Payout policy — REVERS CANADA" }, { name: "description", content: "How and when REVERS CANADA releases funds." }] }),
  component: () => (
    <article className="prose dark:prose-invert mx-auto max-w-3xl px-4 py-16">
      <h1>Payout policy</h1>
      <h2>Eligibility</h2>
      <ul>
        <li>Identity verification approved</li>
        <li>Payout verification approved</li>
        <li>Campaign in good standing (not suspended or under review)</li>
        <li>Available balance after refunds and prior withdrawals</li>
      </ul>
      <h2>Timing</h2>
      <p>Approved payouts typically arrive in 3–7 business days. We may delay or hold payouts for fraud review or pending refunds.</p>
      <p className="text-sm text-muted-foreground">Donations are reviewed under fraud prevention rules. Withdrawals require identity and payout verification.</p>
    </article>
  ),
});
