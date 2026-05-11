import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/help")({
  head: () => ({ meta: [{ title: "Help Center — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">Help Center</h1>
      <div className="mt-8 space-y-4">
        {[
          ["How do I start a fundraiser?", "Click 'Start a fundraiser' from anywhere on the site and follow the steps."],
          ["What fees does REVERS CANADA charge?", "We use a transparent platform fee plus standard payment processing. Tips are optional."],
          ["How fast do I get my funds?", "After verification, you can request payouts to your Canadian bank account."],
          ["Is my donation tax-deductible?", "Personal fundraisers are not tax-deductible. Registered charity campaigns may be — check with the organizer."],
          ["How do I report a fundraiser?", "Use the 'Report fundraiser' button on any campaign page."],
        ].map(([q, a]) => (
          <details key={q} className="rounded-lg border p-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </div>
  ),
});
