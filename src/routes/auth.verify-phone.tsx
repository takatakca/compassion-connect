import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { localizeError } from "@/lib/copy/errors";

export const Route = createFileRoute("/auth/verify-phone")({
  head: () => ({ meta: [{ title: "Verify phone — REVERS CANADA" }] }),
  component: VerifyPhonePage,
});

function VerifyPhonePage() {
  const [phone, setPhone] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return toast.error(localizeError("Auth not configured."));
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ phone });
    setLoading(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Verification code sent.");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ phone, token, type: "phone_change" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Phone verified!");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Verify your phone</h1>
      <p className="mt-1 text-muted-foreground">Required for withdrawals and security.</p>
      {!sent ? (
        <form onSubmit={send} className="mt-8 space-y-4">
          <div><Label>Phone (E.164)</Label><Input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+14165551234" /></div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Sending…" : "Send code"}</Button>
        </form>
      ) : (
        <form onSubmit={verify} className="mt-8 space-y-4">
          <div><Label>Code</Label><Input required value={token} onChange={(e) => setToken(e.target.value)} /></div>
          <Button type="submit" className="w-full" disabled={loading}>{loading ? "Verifying…" : "Verify"}</Button>
        </form>
      )}
    </div>
  );
}
