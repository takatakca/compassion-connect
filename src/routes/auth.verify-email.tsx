import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { z } from "zod";
import { localizeError } from "@/lib/copy/errors";

const searchSchema = z.object({ email: z.string().email().optional() });

export const Route = createFileRoute("/auth/verify-email")({
  head: () => ({ meta: [{ title: "Check your email — REVERS CANADA" }] }),
  validateSearch: (s) => searchSchema.parse(s),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { email: initialEmail } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState(initialEmail ?? "");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);

  async function resend() {
    if (!supabaseConfigured || !supabase) return toast.error(localizeError("Auth not configured."));
    if (!email) return toast.error("Enter your email first.");
    setLoading(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Verification email re-sent.");
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Email verified!");
    navigate({ to: "/dashboard" });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-6 w-6 text-primary" />
        </div>
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          We sent a confirmation link{email ? ` to ${email}` : ""}. Click the link to activate your account.
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button className="w-full" onClick={resend} disabled={loading} variant="outline">
          {loading ? "Sending…" : "Resend verification email"}
        </Button>
        <Button className="w-full" variant="ghost" onClick={() => setShowOtp((v) => !v)}>
          {showOtp ? "Hide code entry" : "I have a 6-digit code"}
        </Button>
        {showOtp && (
          <form onSubmit={verifyCode} className="space-y-3">
            <div>
              <Label>6-digit code</Label>
              <Input required value={token} onChange={(e) => setToken(e.target.value)} inputMode="numeric" />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Verifying…" : "Verify email"}
            </Button>
          </form>
        )}
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link to="/login" className="text-primary">Back to log in</Link>
      </p>
    </div>
  );
}
