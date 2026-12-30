import { createServerFn } from "@tanstack/react-start";
import { contactInput, contactRecord } from "./contact";

export const submitContactRequest = createServerFn({ method: "POST" })
  .validator((data: unknown) => contactInput.safeParse(data).data ?? null)
  .handler(async ({ data }) => {
    if (!data) return { ok: false as const, reason: "invalid" };
    const { supabaseAdmin } = await import("./supabase-admin.server");
    if (!supabaseAdmin) return { ok: false as const, reason: "not_configured" };
    try {
      const { getAuthedUser } = await import("./auth.server");
      const user = await getAuthedUser();
      const requesterId = user?.emailConfirmed && user.email === data.email ? user.id : null;
      const { data: saved, error } = await supabaseAdmin
        .from("contact_requests")
        .insert(contactRecord(data, requesterId))
        .select("id,created_at")
        .single();
      if (!error && saved?.id && saved.created_at) {
        return {
          ok: true as const,
          reference: String(saved.id),
          received: String(saved.created_at),
        };
      }
    } catch {
      // A database or authentication failure must never echo the submission into logs.
    }
    return { ok: false as const, reason: "error" };
  });
