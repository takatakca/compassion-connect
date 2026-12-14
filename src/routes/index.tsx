import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Shield, Heart, Zap, Users, Sparkles, Flame, Clock, Rocket, HandHeart, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CampaignCard } from "@/components/CampaignCard";
import { SEED_CAMPAIGNS, CATEGORY_META } from "@/lib/seed-data";
import { supabaseConfigured } from "@/lib/supabase";
import { getHomepageCampaigns } from "@/lib/homepage.functions";
import type { Campaign } from "@/lib/types";
import { useState } from "react";
import { useI18n, type UiLang } from "@/lib/i18n";

const HOME_HERO: Record<UiLang, { badge: string; heading: string; emphasis: string; location: string; intro: string; start: string; donate: string; explore: string; searchLabel: string; search: string; demo: string; imageAlt: string; community: string; built: string }> = {
  en: { badge: "Made in Canada", heading: "Raise funds. Support people.", emphasis: "Help communities", location: "across Canada.", intro: "Create a fundraiser in minutes, share your story, and receive support from people who care.", start: "Start a fundraiser", donate: "Donate now", explore: "Explore fundraisers", searchLabel: "Search fundraisers", search: "Search", demo: "Demo preview — the fundraisers, donation counts and amounts below are illustrative, not live.", imageAlt: "Canadians supporting each other", community: "Community first", built: "Built for Canadians" },
  fr: { badge: "Fait au Canada", heading: "Collectez des fonds. Soutenez les gens.", emphasis: "Aidez les communautés", location: "partout au Canada.", intro: "Créez une collecte en quelques minutes, partagez votre histoire et recevez le soutien de personnes qui souhaitent vous aider.", start: "Créer une collecte", donate: "Faire un don", explore: "Explorer les collectes", searchLabel: "Rechercher des collectes", search: "Rechercher", demo: "Aperçu de démonstration — les collectes, le nombre de dons et les montants ci-dessous sont illustratifs et non réels.", imageAlt: "Des Canadiens qui se soutiennent", community: "La communauté d’abord", built: "Conçu pour les Canadiens" },
  es: { badge: "Hecho en Canadá", heading: "Recauda fondos. Apoya a las personas.", emphasis: "Ayuda a las comunidades", location: "de todo Canadá.", intro: "Crea una colecta en minutos, comparte tu historia y recibe el apoyo de personas que quieren ayudarte.", start: "Crear una colecta", donate: "Donar ahora", explore: "Explorar colectas", searchLabel: "Buscar colectas", search: "Buscar", demo: "Vista de demostración: las colectas, las cantidades de donaciones y los importes son ilustrativos, no reales.", imageAlt: "Canadienses apoyándose mutuamente", community: "La comunidad primero", built: "Diseñado para los canadienses" },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "REVERS CANADA — Raise funds. Support people. Help communities." },
      { name: "description", content: "Start a Canadian fundraiser in minutes. Raise money for medical bills, memorials, families, and community causes." },
    ],
  }),
  component: HomePage,
});

function Section({ title, subtitle, icon: Icon, campaigns }: { title: string; subtitle?: string; icon: React.ComponentType<{ className?: string }>; campaigns: Campaign[] }) {
  if (!campaigns.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold md:text-3xl">
            <Icon className="h-6 w-6 text-primary" /> {title}
          </h2>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <Button asChild variant="ghost" size="sm"><Link to="/browse">View all →</Link></Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {campaigns.slice(0, 3).map((c) => <CampaignCard key={c.id} c={c} />)}
      </div>
    </section>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { uiLang } = useI18n();
  const copy = HOME_HERO[uiLang];
  const [q, setQ] = useState("");

  const { data } = useQuery({
    queryKey: ["homepage-campaigns"],
    queryFn: () => getHomepageCampaigns(),
    staleTime: 60_000,
  });

  const fallbackFeatured = SEED_CAMPAIGNS.filter((c) => c.featured);
  const fallbackRecent = [...SEED_CAMPAIGNS].sort((a, b) => (b.created_at > a.created_at ? 1 : -1));
  const fallbackUrgent = SEED_CAMPAIGNS.filter((c) => c.urgency === "critical" || c.urgency === "urgent");

  // Never present sample donations or invented balances when production is configured.
  const demoMode = !supabaseConfigured;
  const featured = demoMode ? fallbackFeatured : (data?.featured ?? []);
  const trending = demoMode ? [] : (data?.trending ?? []);
  const urgent = demoMode ? fallbackUrgent : (data?.urgent ?? []);
  const recent = demoMode ? fallbackRecent : (data?.recent ?? []);

  return (
    <>
      {demoMode && (
        <div role="status" className="border-b border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm text-amber-950">
          {copy.demo}
        </div>
      )}
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-accent/40 to-background">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="flex flex-col justify-center">
            <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles aria-hidden="true" className="h-3 w-3" /> {copy.badge}
            </span>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              {copy.heading}{" "}
              <span className="text-primary">{copy.emphasis}</span>{" "}{copy.location}
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              {copy.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/start">{copy.start}</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/browse">{copy.donate}</Link></Button>
              <Button asChild size="lg" variant="ghost"><Link to="/browse">{copy.explore}</Link></Button>
            </div>
            <form
              className="mt-8 flex max-w-md gap-2"
              onSubmit={(e) => { e.preventDefault(); navigate({ to: "/browse", search: { q } as never }); }}
            >
              <div className="relative min-w-0 flex-1">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  aria-label={copy.searchLabel}
                  placeholder={copy.searchLabel}
                  className="pl-9"
                />
              </div>
              <Button type="submit">{copy.search}</Button>
            </form>
          </div>
          <div className="relative">
            <div className="aspect-square overflow-hidden rounded-2xl bg-muted shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=900&q=80"
                alt={copy.imageAlt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 hidden rounded-xl border bg-card p-4 shadow-lg md:block">
              <div className="text-xl font-bold text-primary">{copy.community}</div>
              <div className="text-xs text-muted-foreground">{copy.built}</div>
            </div>
          </div>
        </div>
      </section>

      <Section title="Featured fundraisers" subtitle="Causes Canadians are rallying around right now" icon={Sparkles} campaigns={featured} />
      <Section title="Trending this week" subtitle="Most-supported fundraisers in the last 7 days" icon={Flame} campaigns={trending} />
      <Section title="Urgent" subtitle="Time-sensitive causes that need help now" icon={Clock} campaigns={urgent} />
      <Section title="Recently launched" subtitle="Fresh fundraisers from across Canada" icon={Rocket} campaigns={recent} />
      {!demoMode && !data?.featured.length && !data?.recent.length && !data?.trending.length && !data?.urgent.length && (
        <section className="mx-auto max-w-7xl px-4 py-12 text-center" aria-live="polite">
          <h2 className="text-2xl font-bold">Fundraisers are coming soon</h2>
          <p className="mt-2 text-muted-foreground">Verified public fundraisers will appear here when available.</p>
        </section>
      )}

      {/* Categories */}
      <section className="bg-muted/40 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-8 text-3xl font-bold">Browse by category</h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {Object.entries(CATEGORY_META).map(([name, meta]) => (
              <Link
                key={name}
                to="/browse"
                search={{ category: name } as never}
                className="rounded-xl border bg-card p-5 text-center transition hover:border-primary hover:shadow"
              >
                <div className="text-3xl">{meta.emoji}</div>
                <div className="mt-2 font-semibold">{name}</div>
                <div className="mt-1 text-xs text-muted-foreground">{meta.description}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold">How REVERS CANADA works</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { icon: Heart, title: "Start your fundraiser", text: "Tell your story, set a goal, and add a photo. It takes a few minutes." },
            { icon: Users, title: "Share with your community", text: "Send your fundraiser to friends, family and supporters across Canada." },
            { icon: Zap, title: "Receive donations securely", text: "Funds are processed safely and transferred to you when you need them." },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl border p-6">
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
                <s.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-xl font-semibold">{i + 1}. {s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section className="bg-secondary py-16 text-secondary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-2">
          <div>
            <Shield className="h-10 w-10 text-primary" />
            <h2 className="mt-4 text-3xl font-bold">Trust & Safety, built in</h2>
            <p className="mt-3 text-secondary-foreground/80">
              Every fundraiser is reviewed. Donations are encrypted. Funds are protected.
              Our trust team is here for you every step of the way.
            </p>
            <Button asChild className="mt-6" variant="default">
              <Link to="/trust-safety">Learn about our safeguards</Link>
            </Button>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {["Verified organizers", "Encrypted donations", "Refund support", "Canadian-owned", "Report a concern", "Transparent fees"].map((t) => (
              <li key={t} className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm font-medium">✓ {t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Donor protection + Tips CTAs */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 md:grid-cols-2">
        <div className="rounded-2xl border bg-card p-8">
          <HandHeart className="h-10 w-10 text-primary" />
          <h3 className="mt-4 text-2xl font-bold">Donor protection</h3>
          <p className="mt-2 text-muted-foreground">
            Every donation is protected. If funds are ever misused, our trust team steps in and refunds are available under our policy.
          </p>
          <Button asChild className="mt-5"><Link to="/donor-protection">Read the donor guarantee</Link></Button>
        </div>
        <div className="rounded-2xl border bg-card p-8">
          <Lightbulb className="h-10 w-10 text-primary" />
          <h3 className="mt-4 text-2xl font-bold">Fundraising tips</h3>
          <p className="mt-2 text-muted-foreground">
            Learn what makes a fundraiser successful — from writing your story to sharing with the right audiences at the right time.
          </p>
          <Button asChild variant="outline" className="mt-5"><Link to="/fundraising-tips">Read tips</Link></Button>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground md:px-12">
          <h2 className="text-3xl font-bold md:text-4xl">Ready to make a difference?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-primary-foreground/90">
            Whether you need help or you want to give it, REVERS CANADA is the easiest way to bring Canadians together.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary"><Link to="/start">{copy.start}</Link></Button>
            <Button asChild size="lg" variant="outline" className="bg-transparent text-primary-foreground border-primary-foreground/40 hover:bg-primary-foreground/10">
              <Link to="/browse">{copy.donate}</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
