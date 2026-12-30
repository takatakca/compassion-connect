import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { SUPPORT } from "@/lib/copy/support";

export const Route = createFileRoute("/results")({
  head: () => ({ meta: [{ title: "Résultats du programme · REVERS CANADA" }] }),
  component: Results,
});

function Results() {
  const { uiLang } = useI18n();
  const c = SUPPORT[uiLang];
  return (
    <article lang={uiLang} className="mx-auto max-w-3xl px-5 pb-20 pt-32">
      <h1 className="font-display text-4xl md:text-5xl">{c.results}</h1>
      <p className="my-8 rounded-lg bg-muted p-5 text-lg">{c.empty}</p>
      <h2 className="font-display text-2xl">{c.method}</h2>
      <dl className="mt-4 divide-y">
        {c.metrics.map(([name, method]) => (
          <div className="py-5" key={name}>
            <dt className="font-semibold">{name}</dt>
            <dd className="mt-1">{method}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
