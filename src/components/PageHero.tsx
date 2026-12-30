import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/lib/motion";

type Cta = {
  to:
    | "/get-help"
    | "/start"
    | "/how-we-help"
    | "/browse"
    | "/get-involved"
    | "/events"
    | "/community"
    | "/humanitarian/cuba"
    | "/ventures"
    | "/housing"
    | "/for-fathers"
    | "/signup";
  label: string;
  hash?: string;
};

export function PageHero({
  image,
  kicker,
  title,
  sub,
  primary,
  secondary,
  tone = "primary",
  height = "tall",
  align = "left",
  children,
  imagePosition = "center",
  priority = true,
}: {
  image: string;
  kicker: string;
  title: ReactNode;
  sub?: string;
  primary?: Cta;
  secondary?: Cta;
  tone?: "primary" | "gold" | "teal";
  height?: "tall" | "short";
  align?: "left" | "center";
  children?: ReactNode;
  imagePosition?: string;
  priority?: boolean;
}) {
  const kickerColor =
    tone === "gold" ? "text-gold" : tone === "teal" ? "text-[oklch(0.8_0.1_190)]" : "text-primary";
  const lightColor =
    tone === "gold"
      ? "oklch(0.78 0.11 85 / 22%)"
      : tone === "teal"
        ? "oklch(0.7 0.1 190 / 22%)"
        : "oklch(0.55 0.22 27 / 26%)";

  return (
    <section
      className={`relative isolate overflow-hidden bg-ink text-ink-foreground ${
        height === "tall" ? "min-h-[82svh]" : "min-h-[58svh]"
      } flex items-end`}
    >
      <img
        src={image}
        alt=""
        width={1600}
        height={1000}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className="animate-kenburns absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: imagePosition }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/20 to-transparent" />
      <div
        className="animate-glow pointer-events-none absolute -right-[10%] top-[-20%] h-[70vmin] w-[70vmin] rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${lightColor}, transparent 65%)` }}
      />

      <div
        className={`relative mx-auto w-full max-w-[1500px] px-4 pb-14 pt-32 md:px-8 md:pb-20 md:pt-40 ${
          align === "center" ? "text-center" : ""
        }`}
      >
        <Reveal>
          <span
            className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] ${kickerColor}`}
          >
            <span className="h-px w-8 bg-current" />
            {kicker}
          </span>
        </Reveal>
        <Reveal delay={90}>
          <h1
            className={`mt-5 max-w-[14ch] font-display text-[clamp(2.4rem,7vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.025em] ${
              align === "center" ? "mx-auto" : ""
            }`}
          >
            {title}
          </h1>
        </Reveal>
        {sub && (
          <Reveal delay={180}>
            <p
              className={`mt-6 max-w-xl text-base leading-relaxed text-ink-foreground/75 md:text-lg ${
                align === "center" ? "mx-auto" : ""
              }`}
            >
              {sub}
            </p>
          </Reveal>
        )}
        {(primary || secondary) && (
          <Reveal delay={260}>
            <div
              className={`mt-9 flex flex-wrap gap-3 ${align === "center" ? "justify-center" : ""}`}
            >
              {primary && (
                <Button
                  asChild
                  size="lg"
                  className="btn-sweep min-h-12 h-auto whitespace-normal rounded-full px-7 text-[15px]"
                >
                  <Link to={primary.to} hash={primary.hash}>
                    {primary.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
              {secondary && (
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="glass-light min-h-12 h-auto whitespace-normal rounded-full border-white/25 bg-transparent px-7 text-[15px] text-ink-foreground hover:bg-white/15 hover:text-ink-foreground"
                >
                  <Link to={secondary.to} hash={secondary.hash}>
                    {secondary.label}
                  </Link>
                </Button>
              )}
            </div>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

/** Eyebrow + display headline used across editorial sections. */
export function SectionHead({
  kicker,
  title,
  sub,
  light = false,
  align = "left",
  className = "",
  size = "md",
}: {
  kicker?: string;
  title: ReactNode;
  sub?: string;
  light?: boolean;
  align?: "left" | "center";
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <Reveal className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {kicker && (
        <span
          className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-primary`}
        >
          <span className="h-px w-8 bg-current" />
          {kicker}
        </span>
      )}
      <h2
        className={`mt-4 font-display font-medium leading-[1.02] tracking-[-0.02em] ${
          size === "lg" ? "text-[clamp(2.2rem,5.2vw,4.4rem)]" : "text-[clamp(1.9rem,4vw,3.3rem)]"
        } ${light ? "text-ink-foreground" : "text-foreground"}`}
      >
        {title}
      </h2>
      {sub && (
        <p
          className={`mt-5 max-w-2xl text-base leading-relaxed md:text-lg ${
            light ? "text-ink-foreground/70" : "text-muted-foreground"
          } ${align === "center" ? "mx-auto" : ""}`}
        >
          {sub}
        </p>
      )}
    </Reveal>
  );
}
