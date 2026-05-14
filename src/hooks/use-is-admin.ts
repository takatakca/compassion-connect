import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";
import { useAuth } from "./use-auth";

export function useIsAdmin(): { isAdmin: boolean; loading: boolean } {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !supabaseConfigured || !supabase) {
      setIsAdmin(false); setLoading(false); return;
    }
    let cancelled = false;
    supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle()
      .then(({ data }) => { if (!cancelled) { setIsAdmin(Boolean(data)); setLoading(false); } });
    return () => { cancelled = true; };
  }, [user, authLoading]);

  return { isAdmin, loading };
}
