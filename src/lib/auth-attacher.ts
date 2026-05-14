// Client-side function middleware: attach the current Supabase access token
// as an Authorization header to every createServerFn RPC.
import { createMiddleware } from "@tanstack/react-start";
import { supabase, supabaseConfigured } from "./supabase";

export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  if (!supabaseConfigured || !supabase) return next();
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      return next({
        headers: { Authorization: `Bearer ${token}` },
      });
    }
  } catch {
    // ignore — fall through unauthenticated
  }
  return next();
});
