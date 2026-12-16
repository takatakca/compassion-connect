import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { recordPendingFundraiserConsents } from "@/lib/consent.functions";
import { toast } from "sonner";
import { localizeError } from "@/lib/copy/errors";

const AGREEMENTS = [
  ["consent_truthful", "All information provided is truthful and accurate."],
  ["consent_permission", "I am the beneficiary or have the beneficiary's permission."],
  ["consent_verification", "I agree to identity and beneficiary verification if requested."],
  ["consent_terms", "I agree to the Terms, Refund Policy and Community Guidelines."],
] as const;

export function PendingFundraiserConsent({
  fundraiserId, onAccepted,
}: {
  fundraiserId: string;
  onAccepted: () => void;
}) {
  const record = useServerFn(recordPendingFundraiserConsents);
  const [checked, setChecked] = useState({
    consent_truthful: false,
    consent_permission: false,
    consent_verification: false,
    consent_terms: false,
  });
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      const result = await record({ data: { id: fundraiserId, ...checked } });
      if (!result.ok) toast.error(localizeError(result.error));
      else {
        toast.success("Your consent has been recorded. Review is still pending.");
        onAccepted();
      }
    } catch {
      toast.error("Unable to record consent");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-4 space-y-3 rounded-lg border p-4" aria-label="Fundraiser legal consent">
      <h4 className="text-sm font-semibold">Review your legal declarations</h4>
      <p className="text-xs text-muted-foreground">
        This pending fundraiser needs your current legal consent before the trust team may approve it.
        Accepting these declarations does not publish the fundraiser automatically.
      </p>
      {AGREEMENTS.map(([key, label]) => (
        <label key={key} className="flex items-start gap-2 text-sm">
          <Checkbox
            checked={checked[key]}
            onCheckedChange={(value) => setChecked((state) => ({ ...state, [key]: value === true }))}
            disabled={busy}
          />
          <span>{label}</span>
        </label>
      ))}
      <Button size="sm" onClick={submit} disabled={busy || !Object.values(checked).every(Boolean)}>
        {busy ? "Recording…" : "Accept and record declarations"}
      </Button>
    </section>
  );
}
