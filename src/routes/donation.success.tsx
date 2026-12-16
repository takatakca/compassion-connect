import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getDonationBySession } from "@/lib/donations.functions";
import { Button } from "@/components/ui/button";
import { cad } from "@/lib/format";
import { Heart, Share2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useI18n } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";
import { DATE_LOCALE } from "@/lib/copy/dashboard";

export const Route = createFileRoute("/donation/success")({
  validateSearch: z.object({ session_id: z.string().optional() }),
  head: () => ({ meta: [{ title: "Thank you — REVERS CANADA" }] }),
  component: SuccessPage,
});

function SuccessPage() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].donation;
  const { session_id } = useSearch({ from: "/donation/success" });
  const fetchSession = useServerFn(getDonationBySession);
  const [state, setState] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session_id) { setLoading(false); return; }
    let cancelled = false;
    let attempts = 0;
    const tick = async () => {
      attempts++;
      const res = await fetchSession({ data: { session_id } }).catch(() => null);
      if (cancelled) return;
      if (res?.donation) { setState(res); setLoading(false); return; }
      if (attempts < 10) setTimeout(tick, 1500);
      else setLoading(false);
    };
    tick();
    return () => { cancelled = true; };
  }, [session_id, fetchSession]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Heart className="h-7 w-7" fill="currentColor" />
        </div>
        <h1 className="mt-4 text-3xl font-bold">{t.thanks}</h1>
        <p className="mt-2 text-muted-foreground">{t.thanksSub}</p>

        {loading && <p className="mt-6 text-sm text-muted-foreground">{t.confirming}</p>}

        {!loading && state?.donation && (
          <div className="mt-8 rounded-lg border bg-muted/40 p-6 text-left">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-muted-foreground">{t.amount}</div>
              <div className="text-right font-semibold">{cad(Number(state.donation.amount))}</div>
              {Number(state.donation.platform_tip) > 0 && (
                <>
                  <div className="text-muted-foreground">{t.tip}</div>
                  <div className="text-right">{cad(Number(state.donation.platform_tip))}</div>
                </>
              )}
              <div className="text-muted-foreground">{t.campaign}</div>
              <div className="text-right">{state.campaign?.title ?? "—"}</div>
              <div className="text-muted-foreground">{t.date}</div>
              <div className="text-right">{new Date(state.donation.created_at).toLocaleString(DATE_LOCALE[uiLang])}</div>
              <div className="text-muted-foreground">{t.receipt}</div>
              <div className="text-right font-mono text-xs">{state.donation.receipt_number ?? state.donation.id}</div>
              <div className="text-muted-foreground">{t.status}</div>
              <div className="text-right">{t.statusLabels[state.donation.payment_status] ?? state.donation.payment_status}</div>
            </div>
          </div>
        )}

        {!loading && !state?.donation && (
          <p className="mt-6 text-sm text-muted-foreground">
            {t.pending}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {state?.campaign && (
            <Button asChild>
              <Link to="/fundraiser/$id" params={{ id: state.campaign.id }}>{t.back}</Link>
            </Button>
          )}
          <Button variant="outline" onClick={() => { navigator.clipboard?.writeText(window.location.origin); toast.success(t.copied); }}>
            <Share2 className="h-4 w-4" /> {t.share}
          </Button>
          {state?.donation?.payment_status === "succeeded" && (
            <p className="w-full text-xs text-muted-foreground">
              {t.keepRef}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
