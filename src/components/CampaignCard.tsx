import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { Campaign } from "@/lib/types";
import { cad, pct } from "@/lib/format";
import { Card } from "@/components/ui/card";

export function CampaignCard({ c }: { c: Campaign }) {
  const p = pct(c.raised_amount, c.goal_amount);
  return (
    <Link to="/fundraiser/$id" params={{ id: c.id }} className="group block">
      <Card className="overflow-hidden transition hover:shadow-lg">
        <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={c.cover_image_url}
            alt={c.title}
            loading="lazy"
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        </div>
        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-accent px-2 py-0.5 font-medium text-accent-foreground">
              {c.category}
            </span>
            {c.urgency !== "normal" && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
                {c.urgency === "critical" ? "Critical" : "Urgent"}
              </span>
            )}
          </div>
          <h3 className="line-clamp-2 font-semibold leading-snug">{c.title}</h3>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            {c.city}, {c.province}
          </div>
          <div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${p}%` }} />
            </div>
            <div className="mt-2 flex items-baseline justify-between text-sm">
              <span className="font-semibold">{cad(c.raised_amount)}</span>
              <span className="text-xs text-muted-foreground">of {cad(c.goal_amount)}</span>
            </div>
            <div className="text-xs text-muted-foreground">{c.donation_count} donations</div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
