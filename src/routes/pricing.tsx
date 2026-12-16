import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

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
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].pricing;
  return (
    <div className="mx-auto max-w-3xl px-4 py-16" lang={uiLang}>
      <h1 className="text-4xl font-bold">{c.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        {c.lead}
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border p-6">
          <div className="text-sm font-semibold uppercase text-muted-foreground">{c.platformFee}</div>
          <div className="mt-2 text-4xl font-bold">$0</div>
          <p className="mt-2 text-sm text-muted-foreground">{c.platformText}</p>
        </div>
        <div className="rounded-2xl border p-6">
          <div className="text-sm font-semibold uppercase text-muted-foreground">{c.processing}</div>
          <div className="mt-2 text-4xl font-bold">~2.9% + 30¢</div>
          <p className="mt-2 text-sm text-muted-foreground">{c.processingText}</p>
        </div>
      </div>

      <div className="mt-10 rounded-2xl border bg-card p-6">
        <h2 className="text-xl font-semibold">{c.tipTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {c.tipText}
        </p>
      </div>

      <div className="mt-10 rounded-2xl border p-6">
        <h2 className="text-xl font-semibold">{c.withdrawTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {c.withdrawText}
        </p>
      </div>
    </div>
  );
}
