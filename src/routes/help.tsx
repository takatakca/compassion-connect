import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [{ title: "Help Center — REVERS CANADA" }] }),
  component: HelpPage,
});

function HelpPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].help;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16" lang={uiLang}>
      <h1 className="text-4xl font-bold">{c.title}</h1>
      <div className="mt-8 space-y-4">
        {c.faq.map(([q, a]) => (
          <details key={q} className="rounded-lg border p-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 text-sm text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
