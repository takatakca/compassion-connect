import test from "node:test";
import assert from "node:assert/strict";
import { collectAccountExportRows } from "../src/lib/account-data";

test("account export reads beyond the provider's cap and filters internal fields on every page", async () => {
  const source = Array.from({ length: 1003 }, (_, index) => ({
    id: String(index + 1).padStart(6, "0"),
    status: "completed",
    internal_notes: "fixture",
  }));
  const cursors: (string | null)[] = [];
  const result = await collectAccountExportRows(async (afterId) => {
    cursors.push(afterId);
    const first = afterId === null ? 0 : source.findIndex(({ id }) => id === afterId) + 1;
    return source.slice(first, first + 237);
  });

  assert.deepEqual(cursors, [null, "000237", "000474", "000711", "000948", "001003"]);
  assert.deepEqual(result, source.map(({ id, status }) => ({ id, status })));
});

test("a failure after the first export page rejects the whole export", async () => {
  const failure = new Error("fixture page unavailable");
  const result = collectAccountExportRows(async (afterId) => {
    if (afterId !== null) throw failure;
    return [{ id: "000001" }];
  });

  await assert.rejects(result, (error) => error === failure);
});

test("an export rejects a repeated page instead of indefinitely appending the same rows", async () => {
  await assert.rejects(
    collectAccountExportRows(async () => [{ id: "000001" }]),
    /Account export page did not advance/,
  );
});
