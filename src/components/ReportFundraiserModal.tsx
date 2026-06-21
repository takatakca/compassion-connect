import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Flag } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { submitReport } from "@/lib/reports.functions";
import { toast } from "sonner";
import { CaptchaGate } from "@/components/CaptchaGate";
import { Honeypot } from "@/components/Honeypot";

const REASONS = [
  "Fraud or misleading information",
  "Organizer identity concern",
  "Funds misuse concern",
  "Harmful or abusive content",
  "Duplicate fundraiser",
  "Other",
];

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

export function ReportFundraiserModal({ campaignId }: { campaignId: string }) {
  const submit = useServerFn(submitReport);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [hp, setHp] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [busy, setBusy] = useState(false);

  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (CAPTCHA_REQUIRED && !captchaToken) { toast.error("Please complete the security check."); return; }
    setBusy(true);
    const res = await submit({ data: { campaign_id: campaignId, reporter_email: email, reason, details, hp, captcha_token: captchaToken } });
    setBusy(false);
    if (!res.ok) { toast.error(res.error || "Failed"); return; }
    toast.success("Report submitted. Our trust team will review it.");
    setOpen(false); setEmail(""); setDetails(""); setCaptchaToken("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><Flag className="h-4 w-4" /> Report fundraiser</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Report this fundraiser</DialogTitle></DialogHeader>
        <form onSubmit={send} className="space-y-3">
          <Honeypot value={hp} onChange={setHp} />
          <div>
            <Label>Your email</Label>
            <Input type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <Label>Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Details (optional)</Label>
            <Textarea rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <CaptchaGate onToken={onToken} />
          {!SITE_KEY && (
            <p className="text-[11px] text-muted-foreground">Security check disabled in preview.</p>
          )}
          <p className="text-xs text-muted-foreground">
            Reports are confidential. Submitting false reports may violate our community guidelines.
          </p>
          <Button type="submit" className="w-full" disabled={busy || (CAPTCHA_REQUIRED && !captchaToken)}>
            {busy ? "Submitting…" : "Submit report"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
