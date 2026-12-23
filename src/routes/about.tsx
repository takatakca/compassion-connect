import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About — REVERS CANADA" }] }),
  component: AboutPage,
});

function AboutPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].about;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16" lang={uiLang}>
      <h1 className="text-4xl font-bold">{c.title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{c.lead}</p>
      <h2 className="mt-10 text-2xl font-semibold">{c.missionTitle}</h2>
      <p className="mt-3">{c.mission}</p>
      <h2 className="mt-10 text-2xl font-semibold">{c.differentTitle}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        {c.different.map((x) => <li key={x}>{x}</li>)}
      </ul>
    </div>
  );
}
