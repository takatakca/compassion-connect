// Law 25 self-service: a signed-in person can download what REVERS holds about
// them and file a deletion request. Deletion is a request, not an instant wipe:
// donation and payout records must be kept for legal reasons, so the person in
// charge reviews each request (privacy policy: answer within 30 days).
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getAuthedUser } from "./auth.server";
import { supabaseAdmin } from "./supabase-admin.server";
import { DELETION_MARKER, deletionRequestMessage } from "./account-data";
import { collectAccountData, type ReadPage } from "./account-export";

const readPage: ReadPage = async (table, column, values, afterId) => {
  const admin = supabaseAdmin;
  if (!admin) throw new Error("export:not_configured");
  let query = admin
    .from(table)
    .select("*")
    .in(column, values)
    .order("id", { ascending: true })
    .limit(500);
  if (afterId !== null) query = query.gt("id", afterId);
  const { data, error } = await query;
  // A table that this database never installed holds nothing; it is named in the file.
  if (error?.code === "PGRST205" || error?.code === "42P01")
    return { rows: [], missingTable: true };
  if (error || !Array.isArray(data)) throw new Error(`export:${table}`);
  return { rows: data };
};

export const exportMyData = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user) return { ok: false as const, error: "unauthorized" };
  if (!supabaseAdmin) return { ok: false as const, error: "not_configured" };
  try {
    const { sections, unavailable } = await collectAccountData(
      { id: user.id, confirmedEmail: user.emailConfirmed ? user.email : null },
      readPage,
    );
    const { profiles, ...rest } = sections;
    // Returned as a JSON string: rows are arbitrary columns, the client only saves the file.
    return {
      ok: true as const,
      json: JSON.stringify(
        {
          exported_at: new Date().toISOString(),
          account: { id: user.id, email: user.email },
          profile: profiles[0] ?? null,
          // Records only. Files (identity and case documents) stay in private storage
          // and are provided on request by the person in charge.
          ...rest,
          unavailable_sections: unavailable,
        },
        null,
        2,
      ),
    };
  } catch {
    console.error("[privacy] export failed");
    return { ok: false as const, error: "error" };
  }
});

export const requestAccountDeletion = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ note: z.string().max(1000).optional().default("") }).parse(d),
  )
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "unauthorized" };
    if (!supabaseAdmin) return { ok: false as const, error: "not_configured" };
    if (!user.email) return { ok: false as const, error: "no_email" };

    // One open request per account.
    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("contact_requests")
      .select("id")
      .eq("topic", "privacy")
      .neq("status", "closed")
      .like("message", `${DELETION_MARKER} user=${user.id}%`)
      .limit(1);
    if (lookupError) return { ok: false as const, error: "error" };
    if (existing && existing.length > 0) return { ok: true as const, already: true };

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (profileError) return { ok: false as const, error: "error" };
    const { error } = await supabaseAdmin.from("contact_requests").insert({
      topic: "privacy",
      name: (profile?.full_name as string | null) || user.email,
      email: user.email,
      message: deletionRequestMessage(user.id, data.note),
    });
    if (error?.code === "23505") {
      const { data: duplicate, error: duplicateError } = await supabaseAdmin
        .from("contact_requests")
        .select("id")
        .eq("topic", "privacy")
        .neq("status", "closed")
        .like("message", `${DELETION_MARKER} user=${user.id}%`)
        .limit(1);
      if (!duplicateError && duplicate?.length) return { ok: true as const, already: true };
    }
    if (error) {
      console.error("[privacy] deletion request failed");
      return { ok: false as const, error: "error" };
    }
    return { ok: true as const, already: false };
  });
