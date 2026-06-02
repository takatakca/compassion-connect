import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [
    { title: "Pricing — REVERS CANADA" },
    { name: "description", content: "Transparent fees on REVERS CANADA. Stripe processing fees apply. Optional platform tip — never required." },
    { property: "og:title", content: "Pricing — REVERS CANADA" },
    { property: "og:description", content: "How much it costs to raise funds on REVERS CANADA." },
  ] }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">Transparent pricing</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        We believe Canadians shouldn't be surprised by hidden fees. Here's exactly what comes out of every donation.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border p-6">
          <div className="text-sm font-semibold uppercase text-muted-foreground">Platform fee</div>
          <div className="mt-2 text-4xl font-bold">$0</div>
          <p className="mt-2 text-sm text-muted-foreground">REVERS CANADA does not charge a platform fee. We rely entirely on optional donor tips.</p>
        </div>
        <div className="rounded-2xl border p-6">
          <div className="text-sm font-semibold uppercase text-muted-foreground">Payment processing</div>
          <div className="mt-2 text-4xl font-bold">~2.9% + 30¢</div>
          <p className="mt-2 text-sm text-muted-foreground">Standard Stripe rates for Canadian card donations. International cards may incur higher rates.</p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">Optional donor tip</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          During checkout, donors can add a small optional tip to help us keep REVERS CANADA free.
          Tips are never required and do not affect how much reaches the fundraiser.
        </p>
      </div>

      <div className="mt-10 rounded-2xl border p-6">
        <h2 className="text-xl font-semibold">Withdrawals</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Withdrawals to Canadian bank accounts and Interac e-Transfer have no fee from us. Identity verification is required before the first payout.
        </p>
      </div>
    </div>
  );
}
