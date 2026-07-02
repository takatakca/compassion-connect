import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({ meta: [{ title: "Signing in… — REVERS CANADA" }] }),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!supabase) { setError("Auth not configured."); return; }
      // Supabase auto-exchanges the OAuth code (detectSessionInUrl=true).
      // Give it a moment, then read the session.
      await new Promise((r) => setTimeout(r, 400));
      const { data, error: sessErr } = await supabase.auth.getSession();
      if (cancelled) return;
      if (sessErr) { setError(sessErr.message); return; }
      if (!data.session) {
        // Wait a bit longer in case the exchange is still in flight
        await new Promise((r) => setTimeout(r, 800));
        const retry = await supabase.auth.getSession();
        if (!retry.data.session) { navigate({ to: "/login" }); return; }
      }

      // Best-effort profile sync — never block redirect on failure
      try {
        const { data: userData } = await supabase.auth.getUser();
        const u = userData.user;
        if (u) {
          const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
          await supabase.from("profiles").upsert(
            {
              id: u.id,
              email: u.email ?? null,
              full_name: (meta.full_name as string) ?? (meta.name as string) ?? null,
              phone: u.phone ?? (meta.phone as string) ?? null,
              email_verified: Boolean(u.email_confirmed_at),
              phone_verified: Boolean(u.phone_confirmed_at),
              last_login_at: new Date().toISOString(),
            },
            { onConflict: "id" },
          );
        }
      } catch { /* ignore — profile row may be created by trigger */ }

      navigate({ to: "/dashboard" });
    })();
    return () => { cancelled = true; };
  }, [navigate]);

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      {error ? (
        <>
          <p className="text-destructive">{error}</p>
          <p className="mt-3 text-sm"><Link to="/login" className="text-primary">Back to log in</Link></p>
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin" />
          <p>Signing you in…</p>
        </div>
      )}
    </div>
  );
}
