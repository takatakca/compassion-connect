import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { requireAdmin } from "./auth.server";

async function logAction(adminId: string, action: string, target_type?: string, target_id?: string, metadata?: unknown) {
  if (!supabaseAdmin) return;
  await supabaseAdmin.from("admin_audit_logs").insert({
    admin_user_id: adminId, action, target_type, target_id, metadata: metadata as any,
  });
}

export const listUsers = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ q: z.string().max(200).optional().default("") }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdminConfigured || !supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin
      .from("profiles")
      .select("id,full_name,email,phone,suspended,verified,created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (data.q) q = q.or(`full_name.ilike.%${data.q}%,email.ilike.%${data.q}%`);
    const { data: profiles } = await q;
    const ids = (profiles ?? []).map((p) => p.id);
    const { data: roles } = ids.length
      ? await supabaseAdmin.from("user_roles").select("user_id,role").in("user_id", ids)
      : { data: [] as { user_id: string; role: string }[] };
    const roleMap = new Map<string, string[]>();
    (roles ?? []).forEach((r) => {
      const arr = roleMap.get(r.user_id) ?? [];
      arr.push(r.role);
      roleMap.set(r.user_id, arr);
    });
    return {
      rows: (profiles ?? []).map((p) => ({ ...p, roles: roleMap.get(p.id) ?? ["user"] })),
    };
  });

export const setUserRole = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      user_id: z.string().uuid(),
      role: z.enum(["user", "admin", "moderator"]),
      grant: z.boolean(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    if (data.grant) {
      const { error } = await supabaseAdmin.from("user_roles")
        .insert({ user_id: data.user_id, role: data.role });
      if (error && !String(error.message).includes("duplicate")) return { ok: false as const, error: error.message };
    } else {
      const { error } = await supabaseAdmin.from("user_roles")
        .delete().eq("user_id", data.user_id).eq("role", data.role);
      if (error) return { ok: false as const, error: error.message };
    }
    await logAction(guard.user.id, data.grant ? "role.grant" : "role.revoke", "user", data.user_id, { role: data.role });
    return { ok: true as const };
  });

export const setUserSuspended = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ user_id: z.string().uuid(), suspended: z.boolean() }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { error } = await supabaseAdmin.from("profiles").update({ suspended: data.suspended }).eq("id", data.user_id);
    if (error) return { ok: false as const, error: error.message };
    await logAction(guard.user.id, "user.suspend", "user", data.user_id, { suspended: data.suspended });
    return { ok: true as const };
  });

export const getPlatformOverview = createServerFn({ method: "POST" }).handler(async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { ok: false as const, error: guard.error };
  if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
  const [c, d, w, r, u, v] = await Promise.all([
    supabaseAdmin.from("campaigns").select("status", { count: "exact", head: true }),
    supabaseAdmin.from("donations").select("amount", { count: "exact" }).eq("payment_status", "succeeded"),
    supabaseAdmin.from("withdrawal_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabaseAdmin.from("reports").select("id", { count: "exact", head: true }).eq("status", "open"),
    supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
    supabaseAdmin.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const totalRaised = (d.data ?? []).reduce((s, r) => s + Number(r.amount || 0), 0);
  return {
    ok: true as const,
    stats: {
      campaigns: c.count ?? 0,
      donations: d.count ?? 0,
      raised: totalRaised,
      pendingWithdrawals: w.count ?? 0,
      openReports: r.count ?? 0,
      users: u.count ?? 0,
      pendingVerifications: v.count ?? 0,
    },
  };
});

export const listAuditLog = createServerFn({ method: "POST" }).handler(async () => {
  const guard = await requireAdmin();
  if (!guard.ok) return { rows: [] as any[], error: guard.error };
  if (!supabaseAdmin) return { rows: [] as any[] };
  const { data } = await supabaseAdmin.from("admin_audit_logs")
    .select("*").order("created_at", { ascending: false }).limit(200);
  return { rows: data ?? [] };
});
