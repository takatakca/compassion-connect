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
      <h2>Bot &amp; abuse protection (Cloudflare Turnstile)</h2>
      <p>The following forms are protected by Cloudflare Turnstile and server-side rate limits:</p>
      <ul>
        <li>Donation checkout</li>
        <li>Report a fundraiser</li>
        <li>Account signup</li>
        <li>Email one-time code requests</li>
        <li>SMS one-time code requests</li>
        <li>Verification document uploads</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        Operators: create a Turnstile site at
        {" "}<a href="https://dash.cloudflare.com/?to=/:account/turnstile" target="_blank" rel="noreferrer">Cloudflare Turnstile</a>,
        then set <code>VITE_TURNSTILE_SITE_KEY</code> (client) and <code>TURNSTILE_SECRET_KEY</code> (server).
        In preview/dev with no keys, the widget is hidden and server checks pass through.
      </p>
      <h2>Reporting an issue</h2>
      <p>Contact our security team via the Help page if you suspect a vulnerability or fraudulent campaign.</p>
    </article>
  ),
});
