import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";

export const Route = createFileRoute("/security")({
  head: () => ({ meta: [{ title: "Security — REVERS CANADA" }, { name: "description", content: "How REVERS CANADA protects accounts, donations, and payouts." }] }),
  component: SecurityInfoPage,
});

// Operator setup notes (Turnstile keys) live in .env.example and docs/COOLIFY.md,
// not on this public page.
function SecurityInfoPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].security;
  return (
    <article className="prose dark:prose-invert mx-auto max-w-3xl px-4 py-16" lang={uiLang}>
      <h1>{c.title}</h1>
      <p>{c.lead}</p>
      <h2>{c.accountTitle}</h2>
      <ul>{c.account.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>{c.paymentTitle}</h2>
      <ul>{c.payment.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>{c.botTitle}</h2>
      <p>{c.botLead}</p>
      <ul>{c.bot.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2>{c.reportTitle}</h2>
      <p>{c.report}</p>
    </article>
  );
}
