import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const hotfix = readFileSync(new URL("../supabase/donations-privacy-hotfix.sql", import.meta.url), "utf8");
const donations = readFileSync(new URL("../src/lib/donations.functions.ts", import.meta.url), "utf8");

test("schema.sql uses complete dollar-quote delimiters so it installs on an empty database", () => {
  const lone = schema
    .split("\n")
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => /(^|[^$])\$([^$]|$)/.test(line))
    .map(({ number }) => number);
  assert.deepEqual(lone, []);
});

test("no table policy lets an organizer read donation rows directly", () => {
  for (const sql of [schema, hotfix]) {
    assert.match(sql, /drop policy if exists "donations read by organizer" on public\.donations/i);
    assert.doesNotMatch(sql, /create policy "donations read by organizer"/i);
    assert.doesNotMatch(sql, /create policy "donations public feed"/i);
  }
  assert.match(schema, /create policy "donations donor read own" on public\.donations for select using \(donor_user_id = auth\.uid\(\)\)/i);
});

test("the organizer server function authorizes the caller and redacts anonymous donors", () => {
  assert.match(donations, /viewer\.id !== data\.organizer_id/);
  assert.match(donations, /donor_name: r\.anonymous \? "Anonymous" : r\.donor_name/);
  assert.match(donations, /donor_email: r\.anonymous \? null : r\.donor_email/);
});
