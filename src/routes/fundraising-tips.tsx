import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/fundraising-tips")({
  head: () => ({ meta: [
    { title: "Fundraising Tips — REVERS CANADA" },
    { name: "description", content: "Proven tips to make your REVERS CANADA fundraiser more successful." },
    { property: "og:title", content: "Fundraising Tips — REVERS CANADA" },
    { property: "og:description", content: "How to run a successful fundraiser." },
  ] }),
  component: () => (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate">
      <h1>Fundraising Tips</h1>
      <p>The strongest fundraisers share three things: a clear story, frequent updates, and a strong opening week.</p>
      <h2>Write a story people remember</h2>
      <ul>
        <li>Open with one sentence about who is helped and why.</li>
        <li>Explain the situation in plain language — no jargon.</li>
        <li>State the specific goal: what the money will do.</li>
        <li>Close with how donors can help beyond donating (sharing, prayers, words of support).</li>
      </ul>
      <h2>Use a strong cover photo</h2>
      <p>A real photo of the beneficiary or the situation drives 2–3× more donations than a generic stock image.</p>
      <h2>Share within the first 48 hours</h2>
      <p>Most fundraisers reach 80% of their goal in the first two weeks. The first 48 hours are critical — share with family, close friends, your faith community, and workplace before going public.</p>
      <h2>Post updates</h2>
      <p>Even a short weekly update keeps donors engaged and encourages them to re-share.</p>
      <h2>Say thank you</h2>
      <p>Thank donors publicly. People give to people, and gratitude builds momentum.</p>
    </article>
  ),
});
