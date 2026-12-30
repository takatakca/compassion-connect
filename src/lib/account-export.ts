// Law 25 export: which rows belong to an account. Pure (no server imports), unit-tested.
// Only ownership columns are used: a staff member, mentor or reviewer never receives
// another person's file through their own export.
import { collectAccountExportRows } from "./account-data";

export type Row = Record<string, unknown>;
export type ReadPage = (
  table: string,
  column: string,
  values: string[],
  afterId: string | null,
) => Promise<{ rows: Row[]; missingTable?: boolean }>;

type Source = {
  table: string;
  /** Column matched against the account id, the confirmed email, or a parent's row ids. */
  by: [column: string, from: "user" | "email" | string][];
  /** Keep only rows passing this test. */
  keep?: (row: Row, accountId: string) => boolean;
};

const own = (table: string, column = "user_id"): Source => ({ table, by: [[column, "user"]] });
const child = (table: string, column: string, parent: string): Source => ({
  table,
  by: [[column, parent]],
});

// Order matters: a parent comes before its children.
export const EXPORT_SOURCES: Source[] = [
  own("profiles", "id"),
  own("user_roles"),
  own("campaigns", "organizer_id"),
  {
    table: "donations",
    by: [
      ["donor_user_id", "user"],
      ["donor_email", "email"],
    ],
  },
  own("withdrawal_requests", "organizer_id"),
  own("refund_requests", "requested_by"),
  own("verification_requests"),
  child("verification_documents", "verification_request_id", "verification_requests"),
  own("notifications"),
  own("revers_profiles"),
  own("father_profiles"),
  child("father_children", "father_profile_id", "father_profiles"),
  child("father_needs", "father_profile_id", "father_profiles"),
  child("father_goals", "father_profile_id", "father_profiles"),
  child("father_program_enrollments", "father_profile_id", "father_profiles"),
  child("father_employment_support", "father_profile_id", "father_profiles"),
  child("father_ventures", "father_profile_id", "father_profiles"),
  child("father_mentorships", "father_profile_id", "father_profiles"),
  child("father_activities", "father_profile_id", "father_profiles"),
  {
    table: "father_support_cases",
    by: [
      ["user_id", "user"],
      ["father_profile_id", "father_profiles"],
    ],
  },
  {
    ...child("father_support_case_notes", "case_id", "father_support_cases"),
    keep: (r) => r.staff_only === false,
  },
  child("father_tasks", "case_id", "father_support_cases"),
  child("father_documents", "case_id", "father_support_cases"),
  child("father_referrals", "case_id", "father_support_cases"),
  {
    table: "father_appointments",
    by: [
      ["user_id", "user"],
      ["case_id", "father_support_cases"],
    ],
  },
  own("event_registrations"),
  own("group_memberships"),
  own("attendance_records"),
  own("program_referrals"),
  own("volunteers"),
  own("housing_interest_registry"),
  own("housing_applications"),
  own("housing_waitlist"),
  own("goods_donations", "donor_user_id"),
  child("goods_donation_items", "goods_donation_id", "goods_donations"),
  child("collection_appointments", "goods_donation_id", "goods_donations"),
  {
    table: "contact_requests",
    by: [["email", "email"]],
    // A visitor can type another person's email. Guest messages require manual identity review.
    keep: (row, id) => row.consent_version == null || row.requester_id === id,
  },
  { table: "reports", by: [["reporter_email", "email"]] },
];

const CHUNK = 100;

export async function collectAccountData(
  account: { id: string; confirmedEmail: string | null },
  readPage: ReadPage,
) {
  const sections: Record<string, Row[]> = {};
  const unavailable: string[] = [];

  for (const source of EXPORT_SOURCES) {
    const found = new Map<string, Row>();
    for (const [column, from] of source.by) {
      const values =
        from === "user"
          ? [account.id]
          : from === "email"
            ? account.confirmedEmail
              ? [account.confirmedEmail]
              : []
            : (sections[from] ?? []).map((r) => r.id as string);
      for (let i = 0; i < values.length; i += CHUNK) {
        const chunk = values.slice(i, i + CHUNK);
        const rows = await collectAccountExportRows(async (afterId) => {
          const page = await readPage(source.table, column, chunk, afterId);
          if (page.missingTable) {
            if (!unavailable.includes(source.table)) unavailable.push(source.table);
            return [];
          }
          return page.rows;
        });
        for (const row of rows)
          if (!source.keep || source.keep(row, account.id)) found.set(row.id as string, row);
      }
    }
    sections[source.table] = [...found.values()];
  }
  return { sections, unavailable };
}
