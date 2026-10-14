import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "./supabase-admin.server";
import { getAuthedUser } from "./auth.server";

export const listMyNotifications = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { rows: [] as any[], unread: 0 };
  const { data, count } = await supabaseAdmin.from("notifications")
    .select("*", { count: "exact" }).eq("user_id", user.id).order("created_at", { ascending: false }).limit(100);
  const unread = (data ?? []).filter((r) => !r.read).length;
  return { rows: data ?? [], unread, total: count ?? 0 };
});

export const markNotificationRead = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ok: false as const, error: "Unauthorized" };
    const { error } = await supabaseAdmin.from("notifications").update({ read: true })
      .eq("id", data.id).eq("user_id", user.id);
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const markAllNotificationsRead = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { ok: false as const };
  await supabaseAdmin.from("notifications").update({ read: true }).eq("user_id", user.id).eq("read", false);
  return { ok: true as const };
});

