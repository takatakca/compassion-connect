import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

test("schema.sql uses complete dollar-quote delimiters so it installs on an empty database", () => {
  const lone = schema
    .split("\n")
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => /(^|[^$])\$([^$]|$)/.test(line))
    .map(({ number }) => number);
  assert.deepEqual(lone, []);
});
