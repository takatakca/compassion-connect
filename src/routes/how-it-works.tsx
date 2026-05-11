import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [{ title: "How it works — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="text-4xl font-bold">How it works</h1>
      <ol className="mt-8 space-y-6">
        {[
          ["Create your fundraiser", "Tell your story, set a goal, add a photo. It takes a few minutes."],
          ["Share with your community", "Send your fundraiser to friends, family, and supporters."],
          ["Receive donations securely", "Donations are processed safely and transferred to you."],
          ["Post updates", "Keep supporters informed about your progress."],
          ["Withdraw funds", "Request a payout to your Canadian bank account."],
        ].map(([t, d], i) => (
          <li key={t} className="rounded-xl border p-5">
            <div className="text-sm font-bold text-primary">Step {i + 1}</div>
            <div className="mt-1 text-xl font-semibold">{t}</div>
            <p className="mt-1 text-muted-foreground">{d}</p>
          </li>
        ))}
      </ol>
      <Button asChild size="lg" className="mt-10"><Link to="/start">Start your fundraiser</Link></Button>
    </div>
  ),
});
