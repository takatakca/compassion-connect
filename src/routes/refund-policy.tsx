import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({ meta: [
    { title: "Refund Policy — REVERS CANADA" },
    { name: "description", content: "How donation refunds work on REVERS CANADA. Each request is reviewed case by case by our trust team." },
    { property: "og:title", content: "Refund Policy — REVERS CANADA" },
    { property: "og:description", content: "Our case-by-case donation refund policy." },
  ] }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate">
      <h1>Refund Policy</h1>
      <p>Donations on REVERS CANADA are intended as charitable contributions. Because funds may be promptly transferred to organizers, refunds cannot be guaranteed but are reviewed in good faith on a case-by-case basis.</p>
      <h2>Eligible reasons</h2>
      <ul>
        <li>The fundraiser is determined to be fraudulent.</li>
        <li>The donor made a duplicate or accidental donation.</li>
        <li>Funds have not yet been withdrawn by the organizer.</li>
        <li>The campaign is suspended pending investigation.</li>
      </ul>
      <h2>How to request</h2>
      <p>Donors and organizers can request a refund from their dashboard, or by emailing our trust team. Provide the receipt number, the reason, and any supporting context.</p>
      <h2>Decision timeline</h2>
      <p>We aim to respond within 5 business days. Approved refunds are issued back to the original payment method via Stripe and may take 5–10 business days to appear.</p>
      <h2>Fraud refunds</h2>
      <p>If fraud is confirmed, all confirmed donors will be offered a full refund where possible. Our trust team may also work with payment networks to recover funds.</p>
    </article>
  ),
});
