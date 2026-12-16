import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listMyNotifications, markAllNotificationsRead, markNotificationRead } from "@/lib/notifications.functions";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { DASHBOARD_COPY, DATE_LOCALE } from "@/lib/copy/dashboard";

export const Route = createFileRoute("/dashboard/notifications")({
  head: () => ({ meta: [{ title: "Notifications — REVERS CANADA" }] }),
  component: Page,
});

function Page() {
  const { uiLang } = useI18n();
  const t = DASHBOARD_COPY[uiLang].notifications;
  const list = useServerFn(listMyNotifications);
  const mark = useServerFn(markNotificationRead);
  const markAll = useServerFn(markAllNotificationsRead);
  const [rows, setRows] = useState<any[]>([]);
  const [unread, setUnread] = useState(0);

  async function refresh() { const r = await list({}); setRows(r.rows); setUnread(r.unread); }
  useEffect(() => { refresh(); }, []);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.title} {unread > 0 && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{unread}</span>}</h1>
        <Button variant="outline" disabled={unread === 0} onClick={async () => { await markAll({}); refresh(); }}>{t.markAll}</Button>
      </div>
      {rows.length === 0 ? (
        <div className="mt-6 rounded-xl border p-10 text-center text-muted-foreground">{t.empty}</div>
      ) : (
        <ul className="mt-6 space-y-2">
          {rows.map((n) => (
            <li key={n.id} className={`rounded-lg border p-4 ${n.read ? "" : "bg-accent/40"}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold">{n.title}</div>
                  <div className="text-sm text-muted-foreground">{n.message}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{new Date(n.created_at).toLocaleString(DATE_LOCALE[uiLang])}</div>
                </div>
                {!n.read && (
                  <Button size="sm" variant="ghost" onClick={async () => { await mark({ data: { id: n.id } }); refresh(); }}>{t.mark}</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
