import { useState } from "react";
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

const REASONS = [
  "Fraud or misleading information",
  "Organizer identity concern",
  "Funds misuse concern",
  "Harmful or abusive content",
  "Duplicate fundraiser",
  "Other",
];

export function ReportFundraiserModal({ campaignId }: { campaignId: string }) {
  const submit = useServerFn(submitReport);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [hp, setHp] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await submit({ data: { campaign_id: campaignId, reporter_email: email, reason, details, hp } });
    setBusy(false);
    if (!res.ok) { toast.error(res.error || "Failed"); return; }
    toast.success("Report submitted. Our trust team will review it.");
    setOpen(false); setEmail(""); setDetails("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm"><Flag className="h-4 w-4" /> Report fundraiser</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Report this fundraiser</DialogTitle></DialogHeader>
        <form onSubmit={send} className="space-y-3">
          <input type="text" name="website" value={hp} onChange={(e) => setHp(e.target.value)}
            className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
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
          <p className="text-xs text-muted-foreground">
            Reports are confidential. Submitting false reports may violate our community guidelines.
          </p>
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Submitting…" : "Submit report"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
