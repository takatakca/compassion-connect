import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">About REVERS CANADA</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        REVERS CANADA is a Canadian-owned crowdfunding platform built to help neighbours support each other through life's hardest and proudest moments.
      </p>
      <h2 className="mt-10 text-2xl font-semibold">Our mission</h2>
      <p className="mt-3">We believe Canadians take care of each other. Whether it's a medical emergency in Mississauga, a fire in Trois-Rivières, or a community pantry in Winnipeg, we make it easy to raise funds and easy to give.</p>
      <h2 className="mt-10 text-2xl font-semibold">What makes us different</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>Built and hosted in Canada with CAD payouts</li>
        <li>Transparent, honest fees with optional platform tips</li>
        <li>A real Canadian trust & safety team</li>
        <li>Community-first design across every province and territory</li>
      </ul>
    </div>
  ),
});
