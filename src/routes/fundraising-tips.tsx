import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/fundraising-tips")({
  head: () => ({ meta: [
    { title: "Fundraising Tips — REVERS CANADA" },
    { name: "description", content: "Proven tips to make your REVERS CANADA fundraiser more successful." },
    { property: "og:title", content: "Fundraising Tips — REVERS CANADA" },
    { property: "og:description", content: "How to run a successful fundraiser." },
  ] }),
  component: TipsPage,
});

function TipsPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].tips;
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 prose prose-slate" lang={uiLang}>
      <h1>{c.title}</h1>
      <p>{c.lead}</p>
      <h2>{c.storyTitle}</h2>
      <ul>{c.story.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>{c.photoTitle}</h2>
      <p>{c.photo}</p>
      <h2>{c.shareTitle}</h2>
      <p>{c.share}</p>
      <h2>{c.updatesTitle}</h2>
      <p>{c.updates}</p>
      <h2>{c.thanksTitle}</h2>
      <p>{c.thanks}</p>
    </article>
  );
}
