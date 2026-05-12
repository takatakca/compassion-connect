import { Link } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading, configured } = useAuth();

  if (!configured) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/30 p-6 text-sm">
        <strong>Preview mode.</strong> Connect Supabase (set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>) to enable accounts and live data. Showing demo content for now.
        <div className="mt-4">{children}</div>
      </div>
    );
  }
  if (loading) {
    return <div className="py-20 text-center text-sm text-muted-foreground">Loading…</div>;
  }
  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary"><Lock className="h-6 w-6" /></div>
        <h2 className="text-xl font-semibold">Sign in required</h2>
        <p className="mt-1 text-sm text-muted-foreground">Log in or create an account to access this area.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild><Link to="/login">Log in</Link></Button>
          <Button asChild variant="outline"><Link to="/signup">Sign up</Link></Button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
