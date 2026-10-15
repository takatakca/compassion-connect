import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const hotfix = readFileSync(new URL("../supabase/kyc-profile-privilege-hotfix.sql", import.meta.url), "utf8");
const audit = readFileSync(new URL("../supabase/read-only-predeploy-audit.sql", import.meta.url), "utf8");
const fraud = readFileSync(new URL("../src/lib/fraud.functions.ts", import.meta.url), "utf8");

test("fresh schema and KYC migration revoke direct browser writes", () => {
  for (const sql of [schema, hotfix]) {
    for (const table of ["profiles", "verification_requests", "verification_documents"]) {
      assert.match(sql, new RegExp("revoke\\s+insert,\\s*update,\\s*delete\\s+on\\s+(?:table\\s+)?public\\." + table + "\\s+from\\s+anon,\\s*authenticated", "i"));
    }
    assert.match(sql, /drop policy if exists "verification self rw"/i);
    assert.match(sql, /drop policy if exists "verification docs self rw"/i);
    assert.doesNotMatch(sql, /create policy "verification self rw"/i);
    assert.doesNotMatch(sql, /create policy "verification docs self rw"/i);
  }
});

test("browser Storage upload policy is restricted to an open owned request", () => {
  for (const sql of [schema, hotfix]) {
    assert.match(sql, /v\.user_id\s*=\s*\(select auth\.uid\(\)\)/);
    assert.match(sql, /v\.id::text\s*=\s*\(storage\.foldername\(name\)\)\[2\]/);
    assert.match(sql, /v\.status in \('pending',\s*'needs_more_info'\)/);
  }
});

test("read-only predeployment script audits dangerous KYC browser privileges", () => {
  for (const privilege of [
    "user_can_update_risk_profile",
    "user_can_submit_direct_kyc",
    "user_can_approve_own_kyc",
    "user_can_fake_evidence",
    "user_can_approve_own_evidence",
  ]) {
    assert.ok(audit.includes(privilege), "Audit missing " + privilege);
  }
});

test("every public risk-scoring RPC checks admin permissions", () => {
  const funcs = ["calculateUserRiskScore", "calculateCampaignRiskScore",
    "calculateDonationRiskScore", "calculateWithdrawalRiskScore"];
  for (let i = 0; i < funcs.length; i++) {
    const start = fraud.indexOf("export const " + funcs[i]);
    assert.notEqual(start, -1, "Missing risk-scoring RPC " + funcs[i]);
    const end = i + 1 < funcs.length ? fraud.indexOf("export const " + funcs[i + 1]) : fraud.indexOf("export const createRiskReviewIfNeeded", start);
    assert.ok(end > start);
    assert.ok(fraud.slice(start, end).includes("await requireAdmin()"), "Missing admin guard: " + funcs[i]);
  }
});

test("KYC identity approval cannot silently verify an email address", () => {
  const kyc = readFileSync(new URL("../src/lib/verification.functions.ts", import.meta.url), "utf8");
  assert.ok(!kyc.includes("email_verified: true"));
  assert.ok(kyc.includes("verified: (count ?? 0) > 0"));
  assert.ok(kyc.includes("current.status !== data.status"));
  assert.ok(kyc.includes('document_type === "id_front"'));
  assert.ok(kyc.includes('document_type === "id_back"'));
});
