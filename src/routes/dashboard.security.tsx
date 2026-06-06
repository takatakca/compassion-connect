import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getMySecurityStatus } from "@/lib/fraud.functions";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/dashboard/security")({
  head: () => ({ meta: [{ title: "Security — REVERS CANADA" }] }),
  component: SecurityPage,
});

function Row({ ok, label, action }: { ok: boolean; label: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-md border p-3">
      <div className="flex items-center gap-2">
        {ok ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
        <span className="text-sm">{label}</span>
      </div>
      {action}
    </div>
  );
}

function SecurityPage() {
  const { data, refetch } = useQuery({ queryKey: ["my-security"], queryFn: () => getMySecurityStatus() });
  const p = data?.profile;
  const [newPwd, setNewPwd] = useState("");

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    if (error) return toast.error(error.message);
    toast.success("Password updated.");
    setNewPwd("");
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold">Account security</h1>
      </header>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">Verification</h2>
        <Row ok={!!p?.email_verified} label="Email verified" action={!p?.email_verified && <Button asChild size="sm" variant="outline"><Link to="/auth/otp">Verify</Link></Button>} />
        <Row ok={!!p?.phone_verified} label="Phone verified" action={!p?.phone_verified && <Button asChild size="sm" variant="outline"><Link to="/auth/verify-phone">Verify</Link></Button>} />
        <Row ok={false} label="Google account connected (placeholder)" />
        <Row ok={false} label="Multi-factor authentication (coming soon)" />
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">Recent activity</h2>
        <div className="rounded-md border p-3 text-sm text-muted-foreground">
          {p?.last_login_at ? `Last login: ${new Date(p.last_login_at).toLocaleString()}` : "No recent login recorded."}
          <p className="mt-1">Active session monitoring is on the roadmap.</p>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-muted-foreground">Change password</h2>
        <form onSubmit={changePassword} className="flex gap-2">
          <div className="flex-1"><Label className="sr-only">New password</Label><Input type="password" minLength={8} required value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="New password" /></div>
          <Button type="submit">Update</Button>
        </form>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase text-destructive">Danger zone</h2>
        <Button variant="outline" onClick={() => { void refetch(); toast.message("Account review requested. Our team will contact you."); }}>Request account review</Button>
      </section>
    </div>
  );
}
