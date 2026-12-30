import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n";
import { submitContactRequest } from "@/lib/contact.functions";
import { CONTACT_NOTICE, TOPICS } from "@/lib/contact";
import { SUPPORT } from "@/lib/copy/support";
import { PrivacyNotice } from "@/components/PrivacyNotice";

export const Route = createFileRoute("/contact")({
  validateSearch: z.object({ topic: z.enum(TOPICS).optional().catch(undefined) }),
  head: () => ({ meta: [{ title: "Contact · REVERS CANADA" }] }),
  component: ContactPage,
});

function ContactPage() {
  const { uiLang } = useI18n();
  const c = SUPPORT[uiLang];
  const search = Route.useSearch();
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>(search.topic ?? "general");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ reference: string; received: string }>();
  const [error, setError] = useState<"error" | "invalid">();
  const pending = useRef(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current) return;
    pending.current = true;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(undefined);
    try {
      const r = await submitContactRequest({
        data: {
          topic,
          language: uiLang,
          notice: CONTACT_NOTICE,
          consent: f.has("consent"),
          email: f.get("email"),
          message: f.get("message"),
          website: f.get("website"),
        },
      });
      if (r.ok) setReceipt(r);
      else setError(r.reason === "invalid" ? "invalid" : "error");
    } catch {
      setError("error");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <section lang={uiLang} className="mx-auto max-w-2xl px-5 pb-20 pt-32">
      <h1 className="font-display text-4xl md:text-5xl">{topic === "help" ? c.ask : c.contact}</h1>
      {topic === "help" && <p className="mt-5">{c.urgent}</p>}
      <div role="status" aria-live="polite">
        {receipt && (
          <div className="mt-8 rounded-xl border bg-muted p-6">
            <h2 className="text-xl font-semibold">{c.received}</h2>
            <p className="mt-3">{c.reference}</p>
            <code className="break-all">{receipt.reference}</code>
            <time className="mt-2 block" dateTime={receipt.received}>
              {new Date(receipt.received).toLocaleString(uiLang)}
            </time>
          </div>
        )}
      </div>
      {topic !== "privacy" && <p className="mt-4">{c.goal}</p>}
      {!receipt && (
        <form method="post" onSubmit={onSubmit} className="mt-8">
          <fieldset disabled={busy} className="grid min-w-0 gap-6">
            <label className="grid min-w-0 gap-2">
              {c.topic}
              <select
                className="h-12 w-full min-w-0 rounded-lg border border-slate-500 bg-background px-2"
                value={topic}
                onChange={(e) => setTopic(e.target.value as typeof topic)}
              >
                {TOPICS.map((key) => (
                  <option value={key} key={key}>
                    {c.topics[key]}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2">
              {c.email}
              <Input
                name="email"
                required
                type="email"
                autoComplete="email"
                maxLength={255}
                className="h-12 border-slate-500 md:text-base"
              />
            </label>
            <label className="grid gap-2">
              {c.message}
              <span id="message-hint" className="text-muted-foreground">
                {c.hint}
              </span>
              <Textarea
                name="message"
                required
                maxLength={500}
                rows={4}
                aria-describedby="message-hint"
                className="border-slate-500 md:text-base"
              />
            </label>
            <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
            <PrivacyNotice purpose="contact" />
            <label className="flex items-start gap-3">
              <input
                key={uiLang + topic}
                type="checkbox"
                name="consent"
                required
                className="mt-1 size-5 shrink-0"
              />
              {c.consent}
            </label>
            {error && (
              <p role="alert" className="font-semibold text-destructive">
                {c[error]}
              </p>
            )}
            <Button type="submit" size="lg" className="rounded-full">
              {busy ? c.busy : c.send}
            </Button>
          </fieldset>
        </form>
      )}
    </section>
  );
}
