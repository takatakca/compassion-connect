import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listMyVerifications, submitVerification } from "@/lib/verification.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/verification")({
  head: () => ({ meta: [{ title: "Verification — REVERS CANADA" }] }),
  component: Page,
});

function Page() {
  const list = useServerFn(listMyVerifications);
  const submit = useServerFn(submitVerification);
  const [rows, setRows] = useState<any[]>([]);
  const [type, setType] = useState<"identity" | "beneficiary" | "nonprofit" | "business" | "payout">("identity");
  const [legal, setLegal] = useState("");
  const [dob, setDob] = useState("");
  const [addr, setAddr] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("ON");
  const [postal, setPostal] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() { const r = await list({}); setRows(r.rows); }
  useEffect(() => { refresh(); }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await submit({ data: {
      type, legal_name: legal, date_of_birth: dob || undefined,
      address_line1: addr, city, province, postal_code: postal, country: "CA", notes,
    } });
    setBusy(false);
    if (!res.ok) { toast.error(res.error || "Failed"); return; }
    toast.success("Verification submitted — review takes 1–3 business days.");
    setLegal(""); setDob(""); setAddr(""); setCity(""); setPostal(""); setNotes("");
    refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Identity verification is required before you can withdraw funds. Document upload UI is part of our next release —
          for now submit your details and our trust team will follow up by email.
        </p>
      </div>

      <form onSubmit={send} className="grid gap-4 rounded-xl border bg-card p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label>Verification type</Label>
          <Select value={type} onValueChange={(v: any) => setType(v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="identity">Personal identity</SelectItem>
              <SelectItem value="beneficiary">Beneficiary verification</SelectItem>
              <SelectItem value="nonprofit">Nonprofit organization</SelectItem>
              <SelectItem value="business">Business recovery</SelectItem>
              <SelectItem value="payout">Payout account</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div><Label>Legal name</Label><Input required value={legal} onChange={(e) => setLegal(e.target.value)} /></div>
        <div><Label>Date of birth</Label><Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} /></div>
        <div className="sm:col-span-2"><Label>Address</Label><Input value={addr} onChange={(e) => setAddr(e.target.value)} /></div>
        <div><Label>City</Label><Input value={city} onChange={(e) => setCity(e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Province</Label><Input value={province} onChange={(e) => setProvince(e.target.value)} /></div>
          <div><Label>Postal code</Label><Input value={postal} onChange={(e) => setPostal(e.target.value)} /></div>
        </div>
        <div className="sm:col-span-2"><Label>Notes (optional)</Label><Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} /></div>
        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit verification"}</Button>
        </div>
      </form>

      <div>
        <h2 className="text-lg font-semibold">My submissions</h2>
        {rows.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No verification requests yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr><th className="p-3">Date</th><th className="p-3">Type</th><th className="p-3">Status</th><th className="p-3">Admin notes</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="p-3">{new Date(r.created_at).toLocaleDateString("en-CA")}</td>
                    <td className="p-3 capitalize">{r.type}</td>
                    <td className="p-3 capitalize">{r.status.replace(/_/g, " ")}</td>
                    <td className="p-3 text-muted-foreground">{r.admin_notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
