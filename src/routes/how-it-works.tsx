import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [{ title: "How it works — REVERS CANADA" }] }),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].how;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16" lang={uiLang}>
      <h1 className="text-4xl font-bold">{c.title}</h1>
      <ol className="mt-8 space-y-6">
        {c.steps.map(([t, d], i) => (
          <li key={t} className="rounded-xl border p-5">
            <div className="text-sm font-bold text-primary">{c.step} {i + 1}</div>
            <div className="mt-1 text-xl font-semibold">{t}</div>
            <p className="mt-1 text-muted-foreground">{d}</p>
          </li>
        ))}
      </ol>
      <Button asChild size="lg" className="mt-10"><Link to="/start">{c.cta}</Link></Button>
    </div>
  );
}
