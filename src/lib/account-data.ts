// Pure helpers for Law 25 self-service (no server imports, unit-tested).

/** Columns that must never leave the server in a personal-data export. */
const INTERNAL_KEYS = new Set(["fraud_score", "risk_flags", "admin_notes", "internal_notes", "reviewer_notes"]);

export function stripInternal<T extends Record<string, unknown>>(row: T): Record<string, unknown> {
  return Object.fromEntries(Object.entries(row).filter(([k]) => !INTERNAL_KEYS.has(k)));
}

export async function collectAccountExportRows(
  readPage: (afterId: string | null) => Promise<Record<string, unknown>[]>,
): Promise<Record<string, unknown>[]> {
  const exported: Record<string, unknown>[] = [];
  let afterId: string | null = null;

  while (true) {
    const page = await readPage(afterId);
    // The REST server can return a short page while more rows remain.
    if (page.length === 0) return exported;

    for (const row of page) {
      const { id } = row;
      if (typeof id !== "string" || !id || (afterId !== null && id <= afterId)) {
        throw new Error("Account export page did not advance");
      }

      exported.push(stripInternal(row));
      afterId = id;
    }
  }
}

export const DELETION_MARKER = "[account-deletion-request]";

/** Message stored with a deletion request. Carries the account id so staff can act on it. */
export function deletionRequestMessage(userId: string, note: string): string {
  const clean = note.replace(/\s+/g, " ").trim().slice(0, 1000);
  return `${DELETION_MARKER} user=${userId}${clean ? ` — ${clean}` : ""}`;
}

export function exportFileName(date = new Date()): string {
  return `revers-canada-mes-renseignements-${date.toISOString().slice(0, 10)}.json`;
}
