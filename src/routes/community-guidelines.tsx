import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/community-guidelines")({
  head: () => ({ meta: [
    { title: "Community Guidelines — REVERS CANADA" },
    { name: "description", content: "Rules of the road for fundraisers and donors on REVERS CANADA." },
    { property: "og:title", content: "Community Guidelines — REVERS CANADA" },
    { property: "og:description", content: "Our community standards." },
  ] }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate">
      <h1>Community Guidelines</h1>
      <p>REVERS CANADA is for Canadians helping Canadians. Every fundraiser and donor is expected to follow these rules.</p>
      <h2>Allowed</h2>
      <ul>
        <li>Honest, truthful storytelling about real needs.</li>
        <li>Medical, memorial, family, education, animal welfare, community projects, and nonprofit fundraising.</li>
        <li>Updates that keep donors informed of progress.</li>
      </ul>
      <h2>Not allowed</h2>
      <ul>
        <li>Fraud, identity theft, or misrepresentation.</li>
        <li>Fundraising for illegal activity, hate speech, or to harm others.</li>
        <li>Misuse of donated funds for purposes other than what was advertised.</li>
        <li>Spam, harassment, or abuse of other users.</li>
      </ul>
      <h2>Enforcement</h2>
      <p>Reported fundraisers are reviewed by our trust team. Confirmed violations may be suspended, refunded, and reported to law enforcement.</p>
    </article>
  ),
});
