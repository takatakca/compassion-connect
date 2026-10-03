// Browser-side auth adapters. TAKATAK is the declared production identity authority.
// Until TAKATAK provides official auth config, the REVERS preview adapter is used and
// must never be presented as a TAKATAK session.
import { supabase } from "@/lib/supabase";
import type { AuthAdapter, TakatakPublicStatus } from "./types";

function withReturn(url: string, returnTo?: string) {
  if (!returnTo || typeof window === "undefined") return url;
  const u = new URL(url);
  u.searchParams.set("return_to", new URL(returnTo, window.location.origin).toString());
  return u.toString();
}

const notReady = { ok: false as const, code: "NOT_CONFIGURED" as const, message: "Official TAKATAK token exchange is not configured." };

export function takatakAdapter(status: TakatakPublicStatus): AuthAdapter {
  return {
    kind: "takatak",
    startLogin: (r) => { if (status.loginUrl) window.location.assign(withReturn(status.loginUrl, r)); },
    startSignup: (r) => { const u = status.signupUrl ?? status.loginUrl; if (u) window.location.assign(withReturn(u, r)); },
    exchangeAuthorization: async () => notReady,
    refreshAuthorization: async () => notReady,
    getCurrentIdentity: async () => null,
    logout: async () => {},
  };
}

export const reversPreviewAdapter: AuthAdapter = {
  kind: "revers_preview",
  startLogin: () => { window.location.assign("/login"); },
  startSignup: () => { window.location.assign("/signup"); },
  exchangeAuthorization: async () => ({ ok: false, code: "NOT_CONFIGURED", message: "Handled by /auth/callback." }),
  refreshAuthorization: async () => ({ ok: true, data: null }),
  getCurrentIdentity: async () => {
    if (!supabase) return null;
    const { data } = await supabase.auth.getUser();
    return data.user ? { userId: data.user.id, email: data.user.email ?? null } : null;
  },
  logout: async () => { await supabase?.auth.signOut(); },
};

export function pickAuthAdapter(status: TakatakPublicStatus | undefined): AuthAdapter {
  return status?.authConfigured ? takatakAdapter(status) : reversPreviewAdapter;
}
