import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { toast } from "sonner";
import { Honeypot } from "@/components/Honeypot";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — REVERS CANADA" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [hp, setHp] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hp) return; // honeypot triggered
    if (!supabaseConfigured || !supabase) return toast.error("Auth not configured.");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back!");
    navigate({ to: "/dashboard" });
  }

  async function signInGoogle() {
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: typeof window !== "undefined" ? `${window.location.origin}/auth/callback` : undefined },
    });
    if (error) toast.error(error.message + " (Enable Google in Supabase Auth)");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold">Log in</h1>
      <p className="mt-1 text-muted-foreground">Welcome back to REVERS CANADA.</p>

      <div className="mt-6 space-y-2">
        <Button type="button" variant="outline" className="w-full" onClick={signInGoogle}>Continue with Google</Button>
        <Button type="button" variant="outline" className="w-full" asChild><Link to="/auth/otp">Email me a one-time code</Link></Button>
        <Button type="button" variant="outline" className="w-full" asChild><Link to="/auth/sms">Sign in with SMS</Link></Button>
      </div>

      <div className="my-4 flex items-center gap-2 text-xs text-muted-foreground"><div className="flex-1 border-t" /> or <div className="flex-1 border-t" /></div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Honeypot value={hp} onChange={setHp} />
        <div><Label>Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label>Password</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <Button type="submit" className="w-full" disabled={loading}>{loading ? "Signing in..." : "Log in"}</Button>
      </form>
      <div className="mt-4 flex justify-between text-sm">
        <Link to="/auth/reset-password" className="text-muted-foreground hover:text-foreground">Forgot password?</Link>
        <Link to="/signup" className="text-primary font-medium">Sign up</Link>
      </div>
    </div>
  );
}
