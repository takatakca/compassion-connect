import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  collectAccountData,
  EXPORT_SOURCES,
  type ReadPage,
  type Row,
} from "../src/lib/account-export";

function fake(db: Record<string, Row[]>): ReadPage {
  return async (table, column, values, afterId) => {
    const all = db[table];
    if (!all) return { rows: [], missingTable: true };
    return {
      rows: all
        .filter((r) => values.includes(r[column] as string))
        .filter((r) => afterId === null || (r.id as string) > afterId)
        .sort((a, b) => (a.id as string).localeCompare(b.id as string)),
    };
  };
}

const db = {
  profiles: [{ id: "u1", full_name: "A", last_login_ip: "192.0.2.1", fraud_score: 3 }],
  donations: [
    { id: "d1", donor_user_id: "u1", donor_email: "a@example.test" },
    { id: "d2", donor_user_id: null, donor_email: "a@example.test" },
    { id: "d3", donor_user_id: "u2", donor_email: "b@example.test" },
  ],
  father_profiles: [{ id: "f1", user_id: "u1" }],
  father_children: [
    { id: "c1", father_profile_id: "f1" },
    { id: "c2", father_profile_id: "f2" },
  ],
  father_support_cases: [{ id: "k1", user_id: "u1", father_profile_id: "f1" }],
  father_support_case_notes: [
    { id: "n1", case_id: "k1", staff_only: false },
    { id: "n2", case_id: "k1", staff_only: true },
  ],
  contact_requests: [{ id: "m1", email: "a@example.test" }],
};

test("the export follows ownership through child records, without duplicates or other accounts", async () => {
  const { sections, unavailable } = await collectAccountData(
    { id: "u1", confirmedEmail: "a@example.test" },
    fake(db),
  );
  assert.deepEqual(
    sections.donations.map((r) => r.id),
    ["d1", "d2"],
  );
  assert.deepEqual(
    sections.father_children.map((r) => r.id),
    ["c1"],
  );
  assert.deepEqual(
    sections.father_support_cases.map((r) => r.id),
    ["k1"],
  );
  assert.deepEqual(
    sections.father_support_case_notes.map((r) => r.id),
    ["n1"],
  );
  assert.deepEqual(
    sections.contact_requests.map((r) => r.id),
    ["m1"],
  );
  assert.equal(sections.profiles[0].last_login_ip, "192.0.2.1");
  assert.equal("fraud_score" in sections.profiles[0], false);
  assert.ok(unavailable.includes("volunteers"));
});

test("an unconfirmed email unlocks nothing that is matched by email", async () => {
  const { sections } = await collectAccountData({ id: "u1", confirmedEmail: null }, fake(db));
  assert.deepEqual(
    sections.donations.map((r) => r.id),
    ["d1"],
  );
  assert.deepEqual(sections.contact_requests, []);
});

test("a read failure rejects the whole export", async () => {
  await assert.rejects(
    collectAccountData({ id: "u1", confirmedEmail: null }, async () => {
      throw new Error("fixture");
    }),
    /fixture/,
  );
});

// Every column that points at a person must be either exported or listed here with its reason.
const NOT_EXPORTED: Record<string, string> = {
  admin_audit_logs: "staff action log",
  aid_compliance_reviews: "reviewer_id of a shipment review",
  community_events: "author of a public event",
  compliance_reviews: "internal compliance review: privacy officer decision",
  fraud_events: "anti-fraud signals: privacy officer decision",
  warehouse_intake: "staff receiver only",
};

test("no table linked to an account is silently left out", () => {
  const sql = readdirSync("supabase")
    .filter((f) => f.endsWith(".sql"))
    .map((f) => readFileSync(`supabase/${f}`, "utf8"))
    .join("\n")
    .replace(/--[^\n]*/g, "");
  const renamed = new Map(
    [...sql.matchAll(/\('(support_\w+)','(father_\w+)'\)/g)].map((m) => [m[1], m[2]]),
  );
  const exported = new Set(EXPORT_SOURCES.map((s) => s.table));
  const linked = [
    ...sql.matchAll(/create table (?:if not exists )?public\.(\w+)\s*\(([\s\S]*?)\n\);/gi),
  ]
    .filter((m) => /references\s+(auth\.users|public\.(profiles|father_profiles))/i.test(m[2]))
    .map((m) => renamed.get(m[1]) ?? m[1]);
  assert.ok(linked.length > 10);
  assert.deepEqual(
    linked.filter((t) => !exported.has(t) && !(t in NOT_EXPORTED)),
    [],
  );
});
