import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  listMyVerifications,
  submitVerification,
  recordVerificationDocument,
  listMyVerificationDocuments,
} from "@/lib/verification.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";
import { CaptchaGate } from "@/components/CaptchaGate";

export const Route = createFileRoute("/dashboard/verification")({
  head: () => ({ meta: [{ title: "Verification — REVERS CANADA" }] }),
  component: Page,
});

const ALLOWED_MIME = new Set(["image/jpeg", "image/jpg", "image/png", "application/pdf"]);
const MAX_BYTES = 10 * 1024 * 1024;
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
const IS_PROD = import.meta.env.PROD;
const CAPTCHA_REQUIRED = Boolean(SITE_KEY) && IS_PROD;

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
  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await submit({ data: {
      type, legal_name: legal, date_of_birth: dob || undefined,
      address_line1: addr, city, province, postal_code: postal, country: "CA", notes,
    } });
    setBusy(false);
    if (!res.ok) { toast.error(res.error || "Failed"); return; }
    toast.success("Verification submitted — upload your documents below.");
    setLegal(""); setDob(""); setAddr(""); setCity(""); setPostal(""); setNotes("");
    refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Identity verification is required before withdrawing funds. Submit your details, then attach
          a government-issued ID and any supporting documents. Files are stored privately and only our
          trust team can review them.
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
          <div className="mt-3 space-y-3">
            {rows.map((r) => <RequestCard key={r.id} request={r} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function RequestCard({ request }: { request: any }) {
  const { user } = useAuth();
  const listDocs = useServerFn(listMyVerificationDocuments);
  const record = useServerFn(recordVerificationDocument);
  const [docs, setDocs] = useState<any[]>([]);
  const [docType, setDocType] = useState("id_front");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const onToken = useCallback((t: string) => setCaptchaToken(t), []);

  async function refresh() {
    const r = await listDocs({ data: { verification_request_id: request.id } });
    setDocs(r.rows);
  }
  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [request.id]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!user) { toast.error("Please sign in again"); return; }
    if (!supabaseConfigured || !supabase) { toast.error("Storage not configured"); return; }
    if (!ALLOWED_MIME.has(file.type)) { toast.error("Only JPG, PNG, or PDF files allowed"); return; }
    if (file.size > MAX_BYTES) { toast.error("File must be 10MB or smaller"); return; }
    if (CAPTCHA_REQUIRED && !captchaToken) { toast.error("Please complete the security check before uploading."); return; }

    setUploading(true);
    setProgress("Uploading…");
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
      const path = `${user.id}/${request.id}/${Date.now()}-${safeName}`;
      const { error: upErr } = await supabase.storage
        .from("verification-documents")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) { toast.error(`Upload failed: ${upErr.message}`); return; }
      setProgress("Recording…");
      const res = await record({ data: {
        verification_request_id: request.id,
        file_path: path, file_name: file.name, file_size: file.size,
        mime_type: file.type, document_type: docType,
        captcha_token: captchaToken,
      } });
      if (!res.ok) {
        // best effort cleanup
        await supabase.storage.from("verification-documents").remove([path]).catch(() => {});
        toast.error(res.error || "Failed to record document");
        return;
      }
      toast.success("Document uploaded");
      refresh();
    } catch (err: any) {
      toast.error(err?.message ?? "Upload failed");
    } finally {
      setUploading(false);
      setProgress("");
    }
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div>
          <div className="font-semibold capitalize">{request.type} verification</div>
          <div className="text-xs text-muted-foreground">
            Submitted {new Date(request.created_at).toLocaleDateString("en-CA")} ·
            Status: <span className="capitalize">{request.status.replace(/_/g, " ")}</span>
          </div>
        </div>
      </div>
      {request.admin_notes && (
        <p className="mt-2 rounded-md bg-muted p-2 text-xs text-muted-foreground">
          <strong>Trust team:</strong> {request.admin_notes}
        </p>
      )}

      <div className="mt-3 grid gap-2 sm:grid-cols-[180px_1fr_auto] sm:items-end">
        <div>
          <Label className="text-xs">Document type</Label>
          <Select value={docType} onValueChange={setDocType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="id_front">Government ID — front</SelectItem>
              <SelectItem value="id_back">Government ID — back</SelectItem>
              <SelectItem value="selfie">Selfie with ID</SelectItem>
              <SelectItem value="proof_of_address">Proof of address</SelectItem>
              <SelectItem value="nonprofit_letter">Nonprofit letter</SelectItem>
              <SelectItem value="business_doc">Business document</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">Upload (JPG, PNG, or PDF — max 10MB)</Label>
          <Input type="file" accept="image/jpeg,image/jpg,image/png,application/pdf" onChange={onFile} disabled={uploading || (CAPTCHA_REQUIRED && !captchaToken)} />
        </div>
        <div className="text-xs text-muted-foreground">{progress}</div>
        <div className="sm:col-span-3">
          <CaptchaGate onToken={onToken} />
          {!SITE_KEY && (
            <p className="text-[11px] text-muted-foreground">Security check disabled in preview.</p>
          )}
        </div>
      </div>

      <div className="mt-3">
        <div className="text-xs font-semibold text-muted-foreground">Uploaded documents</div>
        {docs.length === 0 ? (
          <p className="mt-1 text-xs text-muted-foreground">No documents uploaded yet.</p>
        ) : (
          <ul className="mt-1 space-y-1 text-sm">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded border bg-background px-2 py-1 text-xs">
                <span className="truncate">
                  <span className="font-mono">{d.document_type ?? "—"}</span> · {d.file_name} · {(Number(d.file_size) / 1024).toFixed(0)} KB
                </span>
                <span className="capitalize text-muted-foreground">{d.status}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[11px] text-muted-foreground">
          Documents are stored privately. Only you and our trust team can access them.
        </p>
      </div>
    </div>
  );
}
