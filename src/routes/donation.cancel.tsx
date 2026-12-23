import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import { useI18n } from "@/lib/i18n";
import { PUBLIC_COPY } from "@/lib/copy/public";

export const Route = createFileRoute("/donation/cancel")({
  validateSearch: z.object({ campaign_id: z.string().optional() }),
  head: () => ({ meta: [{ title: "Donation cancelled — REVERS CANADA" }] }),
  component: CancelPage,
});

function CancelPage() {
  const { uiLang } = useI18n();
  const t = PUBLIC_COPY[uiLang].donation;
  const { campaign_id } = useSearch({ from: "/donation/cancel" });
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold">{t.cancelled}</h1>
      <p className="mt-2 text-muted-foreground">{t.cancelledSub}</p>
      <div className="mt-6 flex justify-center gap-3">
        {campaign_id ? (
          <Button asChild><Link to="/fundraiser/$id" params={{ id: campaign_id }}>{t.back}</Link></Button>
        ) : (
          <Button asChild><Link to="/browse">{t.browse}</Link></Button>
        )}
      </div>
    </div>
  );
}
