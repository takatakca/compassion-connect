import { Link, useRouterState } from "@tanstack/react-router";
import { AccountMenu } from "@/components/AccountMenu";
import { Menu, X, LayoutDashboard, LogOut, Globe } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth, signOut } from "@/hooks/use-auth";
import { useI18n, UI_LANGS, type UiLang } from "@/lib/i18n";
import { SUPPORT } from "@/lib/copy/support";
import { isHeroRoute } from "@/lib/chrome";

const NAV = [
  { to: "/for-fathers", key: "nav.fathers" },
  { to: "/how-we-help", key: "nav.howWeHelp" },
  { to: "/browse", key: "nav.fundraising" },
  { to: "/community", key: "nav.community" },
  { to: "/events", key: "nav.events" },
  { to: "/housing", key: "nav.housing" },
  { to: "/ventures", key: "nav.ventures" },
  { to: "/humanitarian/cuba", key: "nav.humanitarian" },
  { to: "/get-involved", key: "nav.getInvolved" },
] as const;

export function Wordmark({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { uiLang: lang } = useI18n();
  const tagline = lang === "fr" ? "Pour les pères" : lang === "es" ? "Para padres" : "For fathers";
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] font-display text-[15px] font-bold ${
          tone === "light" ? "bg-ink-foreground text-ink" : "bg-primary text-primary-foreground"
        }`}
      >
        R
      </span>
      <span className="min-w-0 leading-none">
        <span
          className={`block font-display text-[17px] font-semibold tracking-[-0.01em] ${
            tone === "light" ? "text-ink-foreground" : "text-foreground"
          }`}
        >
          REVERS <span className={tone === "light" ? "text-white" : "text-primary"}>CANADA</span>
        </span>
        <span
          className={`mt-1 block text-[9px] uppercase tracking-[0.28em] ${
            tone === "light" ? "text-ink-foreground/80" : "text-muted-foreground"
          }`}
        >
          {tagline}
        </span>
      </span>
    </span>
  );
}

function LangToggle({ tone }: { tone: "dark" | "light" }) {
  const { uiLang, setLang } = useI18n();
  const names: Record<UiLang, string> = { fr: "Français", en: "English", es: "Español" };
  return (
    <div
      role="group"
      aria-label="Langue / Language / Idioma"
      className={`inline-flex shrink-0 items-center gap-0.5 rounded-full border px-1.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${
        tone === "light"
          ? "border-white/25 text-ink-foreground"
          : "border-border text-foreground/70"
      }`}
    >
      <Globe className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
      {UI_LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          onClick={() => setLang(l)}
          aria-label={names[l]}
          aria-pressed={uiLang === l}
          className={`min-h-8 min-w-8 rounded-full px-2 py-0.5 transition-colors ${
            uiLang === l
              ? tone === "light"
                ? "bg-white/20"
                : "bg-muted text-foreground"
              : tone === "light"
                ? "hover:bg-white/10"
                : "hover:bg-muted"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { user } = useAuth();
  const { t, uiLang } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const overHero = isHeroRoute(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const transparent = overHero && !scrolled && !open;
  const tone: "dark" | "light" = transparent ? "light" : "dark";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        transparent
          ? "bg-transparent"
          : "border-b border-border/70 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
      }`}
    >
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-background focus:p-4 focus:text-foreground"
      >
        {SUPPORT[uiLang].skip}
      </a>
      <div className="mx-auto grid max-w-[1500px] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 md:px-8">
        <Link to="/" className="min-w-0">
          <Wordmark tone={tone} />
        </Link>

        <div className="flex items-center gap-2">
          <nav className="hidden items-center gap-1 2xl:flex">
            {NAV.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-full px-3 py-2 text-[13px] font-medium transition-colors ${
                  transparent
                    ? "text-ink-foreground/80 hover:bg-white/10 hover:text-ink-foreground"
                    : "text-foreground/70 hover:bg-muted hover:text-foreground"
                }`}
                activeProps={{
                  className: transparent
                    ? "text-ink-foreground bg-white/10"
                    : "text-foreground bg-muted",
                }}
              >
                {t(l.key)}
              </Link>
            ))}
          </nav>

          <span className="hidden md:inline-flex">
            <LangToggle tone={tone} />
          </span>

          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className={transparent ? "text-ink-foreground hover:bg-white/10" : ""}
                >
                  <Link to="/dashboard">
                    <LayoutDashboard className="h-4 w-4" />
                    {t("nav.dashboard")}
                  </Link>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={signOut}
                  className={transparent ? "text-ink-foreground hover:bg-white/10" : ""}
                >
                  <LogOut className="h-4 w-4" />
                  {t("nav.logout")}
                </Button>
              </>
            ) : (
              <AccountMenu
                triggerClassName={transparent ? "text-ink-foreground hover:bg-white/10" : ""}
              />
            )}
            <Button asChild size="sm" className="btn-sweep rounded-full px-5">
              <Link to="/get-help">{t("nav.getHelp")}</Link>
            </Button>
          </div>

          <button
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors 2xl:hidden ${
              transparent
                ? "text-ink-foreground hover:bg-white/10"
                : "text-foreground hover:bg-muted"
            }`}
            aria-label={open ? t("nav.closeMenu") : t("nav.openMenu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-border bg-background 2xl:hidden">
          <div className="mx-auto flex max-w-[1500px] flex-col gap-1 px-4 py-4">
            {NAV.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-xl px-3 py-3 text-[15px] font-medium hover:bg-muted"
              >
                {t(l.key)}
              </Link>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <LangToggle tone="dark" />
              {user ? (
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to="/dashboard">{t("nav.dashboard")}</Link>
                </Button>
              ) : (
                <Button asChild variant="outline" size="sm" className="flex-1">
                  <Link to="/login">{t("nav.login")}</Link>
                </Button>
              )}
            </div>
            <div className="mt-2 grid gap-2">
              <Button asChild className="rounded-full">
                <Link to="/get-help">{t("nav.getHelp")}</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link to="/start">{t("nav.startFundraiser")}</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t, uiLang } = useI18n();
  return (
    <footer className="mt-0 bg-ink text-ink-foreground">
      <div className="mx-auto max-w-[1500px] px-4 py-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div className="max-w-md">
            <Wordmark tone="light" />
            <p className="mt-5 font-display text-xl leading-snug tracking-[-0.01em]">
              {t("footer.tagline")}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-foreground/80">
              {t("footer.mission")}
            </p>
          </div>
          <FooterCol
            title={t("footer.programs")}
            links={[
              { to: "/for-fathers", label: t("nav.fathers") },
              { to: "/how-we-help", label: t("nav.howWeHelp") },
              { to: "/community", label: t("nav.community") },
              { to: "/events", label: t("nav.events") },
              { to: "/housing", label: t("nav.housing") },
              { to: "/ventures", label: t("nav.ventures") },
              { to: "/humanitarian/cuba", label: t("nav.humanitarian") },
            ]}
          />
          <FooterCol
            title={t("footer.support")}
            links={[
              { to: "/get-help", label: t("nav.getHelp") },
              { to: "/browse", label: t("nav.fundraising") },
              { to: "/start", label: t("nav.startFundraiser") },
              { to: "/get-involved", label: t("nav.getInvolved") },
              { to: "/results", label: SUPPORT[uiLang].results },
              { to: "/help", label: SUPPORT[uiLang].centre },
              { to: "/trust-safety", label: SUPPORT[uiLang].trust },
            ]}
          />
          <FooterCol
            title={t("footer.legal")}
            links={[
              { to: "/terms", label: t("footer.terms") },
              { to: "/privacy", label: t("footer.privacy") },
              { to: "/refund-policy", label: t("footer.refunds") },
              { to: "/donor-protection", label: t("footer.donorProtection") },
              { to: "/login", label: t("nav.login") },
              { to: "/signup", label: t("footer.signup") },
            ]}
          />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1500px] flex-col gap-2 px-4 py-6 text-xs text-ink-foreground/80 md:flex-row md:items-center md:justify-between md:px-8">
          <span>
            © {new Date().getFullYear()} REVERS CANADA. {t("footer.rights")}
          </span>
          <span>{t("footer.confidential")}</span>
          <span>{t("footer.madeIn")}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-ink-foreground/80">
        {title}
      </h2>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className="text-sm text-ink-foreground/75 transition-colors hover:text-ink-foreground"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
