import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/fraud-prevention")({
  head: () => ({ meta: [{ title: "Fraud prevention — REVERS CANADA" }, { name: "description", content: "How we detect and prevent fraudulent fundraisers." }] }),
  component: () => (
    <article className="prose dark:prose-invert mx-auto max-w-3xl px-4 py-16">
      <h1>Fraud prevention</h1>
      <p>Every campaign, donation, and withdrawal on REVERS CANADA passes through automated risk scoring and human review when needed.</p>
      <h2>What we check</h2>
      <ul>
        <li>Organizer identity and account history</li>
        <li>Campaign content, goal size, and reports from the community</li>
        <li>Donation patterns and known abuse signals</li>
        <li>Withdrawal requests against verification status</li>
      </ul>
      <h2>What happens if we flag a campaign</h2>
      <ul>
        <li>Withdrawals may be paused pending verification</li>
        <li>Donors may be eligible for a refund (see Refund Policy)</li>
        <li>Campaigns may be suspended or removed</li>
      </ul>
      <p className="text-sm text-muted-foreground">Funds may be delayed pending verification. REVERS CANADA may suspend campaigns for review at any time.</p>
    </article>
  ),
});
