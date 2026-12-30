import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { RESOURCE_URLS, SUPPORT } from "@/lib/copy/support";
import heroImg from "@/assets/get-help.jpg";

export const Route = createFileRoute("/get-help")({
  head: () => ({
    meta: [
      { title: "Demander de l’aide · REVERS CANADA" },
      { name: "description", content: SUPPORT.fr.intro },
    ],
  }),
  component: GetHelpPage,
});

function GetHelpPage() {
  const { uiLang, t } = useI18n();
  const c = SUPPORT[uiLang];
  return (
    <article lang={uiLang}>
      <section className="relative isolate bg-ink text-ink-foreground">
        <img
          src={heroImg}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative mx-auto max-w-6xl px-5 pb-12 pt-32 md:px-10 md:py-36">
          <h1 className="max-w-2xl font-display text-4xl font-medium md:text-6xl">{c.title}</h1>
          <p className="mt-5 max-w-xl text-lg">{c.intro}</p>
          <Button asChild size="lg" className="mt-7 rounded-full">
            <Link to="/contact" search={{ topic: "help" }}>
              {c.ask}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <p className="mt-4 max-w-xl">{c.goal}</p>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-10 md:px-10">
        <p className="border-l-4 border-primary pl-4 font-medium">{c.urgent}</p>
        <section>
          <h2 className="font-display text-3xl">{c.directory}</h2>
          <ul className="mt-4 divide-y border-y">
            {c.resources.map((text, i) => (
              <li key={text}>
                <a
                  className="flex items-center justify-between gap-4 py-4 text-lg underline underline-offset-4 hover:text-primary"
                  referrerPolicy="no-referrer"
                  href={RESOURCE_URLS[i]}
                >
                  {text}
                  <ArrowUpRight className="shrink-0" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="font-display text-3xl">{c.skills}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {c.pillars.map(([name, description]) => (
              <li key={name} className="rounded-xl bg-muted p-6">
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-2">{description}</p>
              </li>
            ))}
          </ul>
        </section>
        <nav className="flex flex-wrap gap-6 font-semibold underline">
          <Link to="/results">{c.results}</Link>
          <Link to="/start">{t("nav.startFundraiser")}</Link>
        </nav>
      </div>
    </article>
  );
}
