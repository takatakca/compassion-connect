import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const sql = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const schema = sql("supabase/schema.sql");
const migration = sql("supabase/kyc-profile-privilege-hotfix.sql");

test("browser users cannot write their trusted KYC and fraud flags", () => {
  for (const source of [schema, migration]) {
    for (const name of ["profiles", "verification_requests", "verification_documents"]) {
      assert.match(
        source,
        new RegExp(`revoke\\s+insert\\s*,\\s*update\\s*,\\s*delete\\s+on\\s+(?:table\\s+)?public\\.${name}\\s+from\\s+anon\\s*,\\s*authenticated`, "i"),
        `Missing client-write revocation on ${name}`,
      );
    }
    assert.match(source, /drop policy if exists "profiles self update"/);
    assert.match(source, /drop policy if exists "verification self rw"/);
    assert.match(source, /drop policy if exists "verification docs self rw"/);
    assert.doesNotMatch(source, /create policy "profiles self update"/);
    assert.doesNotMatch(source, /create policy "verification self rw"/);
    assert.doesNotMatch(source, /create policy "verification docs self rw"/);
  }
});

test("browser KYC read access is scoped, without blanket writes", () => {
  for (const source of [schema, migration]) {
    assert.match(source, /create policy "verification self read"/);
    assert.match(source, /create policy "verification docs self read"/);
    assert.match(source, /for select to authenticated/);
    assert.match(source, /grant all on (?:public\\.)?profiles[^;]*to service_role/i);
  }
});

test("Storage uploads must target an owned and open verification request", () => {
  for (const source of [schema, migration]) {
    assert.match(source, /create policy "verif docs owner write" on storage\\.objects for insert to authenticated/);
    assert.match(source, /bucket_id\s*=\s*'verification-documents'/);
    assert.match(source, /array_length\(storage\.foldername\(name\),\s*1\)\s*=\s*2/);
    assert.match(source, /v\.id::text\s*=\s*\(storage\.foldername\(name\)\)\[2\]/);
    assert.match(source, /v\.status in \('pending',\s*'needs_more_info'\)/);
  }
});
