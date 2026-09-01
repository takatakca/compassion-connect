import { Link } from "@tanstack/react-router";
import { MapPin, ArrowUpRight } from "lucide-react";
import type { Campaign } from "@/lib/types";
import { cad, pct } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

function initials(name?: string) {
  if (!name) return "R";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

export function CampaignCard({ c, priority = false }: { c: Campaign; priority?: boolean }) {
  const { t } = useI18n();
  const p = pct(c.raised_amount, c.goal_amount);

  return (
    <Link
      to="/fundraiser/$id"
      params={{ id: c.id }}
      className="group relative block h-full overflow-hidden rounded-2xl bg-card card-depth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Photograph */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink">
        <img
          src={c.cover_image_url}
          alt={c.title}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent opacity-90" />

        {/* Need label + urgency */}
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full glass-light px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-foreground">
            {c.need_label ?? c.category}
          </span>
          {c.urgency !== "normal" && (
            <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-foreground">
              {c.urgency === "critical" ? t("card.critical") : t("card.urgent")}
            </span>
          )}
        </div>

        {/* Organizer identity over the photograph */}
        <div className="absolute inset-x-4 bottom-4 flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white/70">
            {c.organizer_avatar_url ? (
              <img
                src={c.organizer_avatar_url}
                alt={c.organizer_name ?? t("card.organizer")}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="grid h-full w-full place-items-center bg-primary text-xs font-bold text-primary-foreground">
                {initials(c.organizer_name)}
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ink-foreground">
              {c.organizer_name}
            </span>
            <span className="block truncate text-[12px] text-ink-foreground/70">
              {c.organizer_context ?? `${c.city}, ${c.province}`}
            </span>
          </span>
        </div>
      </div>

      {/* Editorial body */}
      <div className="flex flex-col gap-4 p-5">
        <h3 className="font-display text-[1.35rem] leading-[1.2] tracking-[-0.01em] text-foreground">
          {c.title}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{c.story}</p>

        <div className="mt-auto">
          <div className="h-[6px] w-full overflow-hidden rounded-full bg-muted">
            <div
              className="progress-anim h-full rounded-full bg-gradient-to-r from-primary to-[oklch(0.66_0.19_38)]"
              style={{ width: `${p}%` }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <span className="font-display text-xl font-semibold tabular-nums">
              {cad(c.raised_amount)}
            </span>
            <span className="text-xs text-muted-foreground">
              {t("card.of")} {cad(c.goal_amount)}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              {c.city}, {c.province}
            </span>
            <span>
              {c.donation_count} {t("card.donations")}
            </span>
          </div>
        </div>
      </div>

      <span className="pointer-events-none absolute right-4 top-[calc(75%+0.5rem)] hidden h-10 w-10 translate-y-3 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 md:grid">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
