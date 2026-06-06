import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({ meta: [{ title: "Signing in… — REVERS CANADA" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  useEffect(() => {
    // Supabase handles the OAuth/magic-link code exchange automatically when
    // detectSessionInUrl is true (default). Just route the user onward.
    const t = setTimeout(async () => {
      const { data } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
      navigate({ to: data.session ? "/dashboard" : "/login" });
    }, 600);
    return () => clearTimeout(t);
  }, [navigate]);
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-muted-foreground">Signing you in…</p>
    </div>
  );
}
