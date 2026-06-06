import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/security")({
  head: () => ({ meta: [{ title: "Security — REVERS CANADA" }, { name: "description", content: "How REVERS CANADA protects accounts, donations, and payouts." }] }),
  component: () => (
    <article className="prose dark:prose-invert mx-auto max-w-3xl px-4 py-16">
      <h1>Security</h1>
      <p>REVERS CANADA uses bank-grade infrastructure (Stripe for payments, Supabase for authentication) and applies multiple layers of fraud prevention to protect donors and organizers.</p>
      <h2>Account protection</h2>
      <ul>
        <li>Email and password, email magic-link, SMS one-time code, and Google sign-in</li>
        <li>Phone verification recommended for all organizers</li>
        <li>Encrypted at rest and in transit</li>
      </ul>
      <h2>Payment protection</h2>
      <ul>
        <li>Card data never touches our servers — handled by Stripe</li>
        <li>All checkout sessions are server-validated</li>
        <li>Refunds available per our refund policy</li>
      </ul>
      <h2>Reporting an issue</h2>
      <p>Contact our security team via the Help page if you suspect a vulnerability or fraudulent campaign.</p>
    </article>
  ),
});
