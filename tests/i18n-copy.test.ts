// The three offered languages must cover the same keys on the home page,
// the fundraiser creation flow and the dashboard, and the pages must use them.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HOME_COPY, CATEGORY_LABELS, categoryLabel } from "../src/lib/copy/home";
import { START_COPY } from "../src/lib/copy/start";
import { DASHBOARD_COPY, DATE_LOCALE } from "../src/lib/copy/dashboard";

const root = new URL("..", import.meta.url).pathname;
const read = (p: string) => readFileSync(join(root, p), "utf8");

function shape(v: unknown, path = ""): string[] {
  if (Array.isArray(v)) return [`${path}[${v.length}]`];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`)).sort();
  return [path];
}
function blanks(v: unknown, path = ""): string[] {
  if (typeof v === "string") return v.trim() ? [] : [path];
  if (Array.isArray(v)) return v.flatMap((x, i) => blanks(x, `${path}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => blanks(x, `${path}.${k}`));
  return [];
}

for (const [name, copy] of Object.entries({ home: HOME_COPY, start: START_COPY, dashboard: DASHBOARD_COPY })) {
  test(`${name}: French and Spanish cover exactly the English keys, with no empty text`, () => {
    const c = copy as Record<string, unknown>;
    assert.deepEqual(Object.keys(c).sort(), ["en", "es", "fr"]);
    assert.deepEqual(shape(c.fr), shape(c.en));
    assert.deepEqual(shape(c.es), shape(c.en));
    assert.deepEqual(blanks(c), []);
  });
}

test("French and Spanish are real translations, not copies of the English", () => {
  const same = (a: unknown, b: unknown): string[] =>
    typeof a === "string" ? (a === b && a.length > 12 ? [a] : [])
      : a && typeof a === "object" ? Object.keys(a).flatMap((k) => same((a as never)[k], (b as never)?.[k])) : [];
  const allowed = new Set(["Notifications"]); // same word in French
  for (const copy of [HOME_COPY, START_COPY, DASHBOARD_COPY]) {
    assert.deepEqual(same(copy.fr, copy.en).filter((x) => !allowed.has(x)), []);
    assert.deepEqual(same(copy.es, copy.en), []);
  }
});

test("the four legal declarations exist in each language and keep their keys", () => {
  const keys = ["consent_permission", "consent_terms", "consent_truthful", "consent_verification"];
  for (const lang of ["en", "fr", "es"] as const) assert.deepEqual(Object.keys(START_COPY[lang].consents).sort(), keys);
  // The record stored on publish is unchanged: four booleans and the policy version.
  const fn = read("src/lib/drafts.functions.ts");
  for (const k of keys) assert.ok(fn.includes(`${k}: data.${k}`));
});

test("every category offered or shown has a French and a Spanish name; stored values stay English", () => {
  const offered = [...read("src/lib/types.ts").matchAll(/^  "([^"]+)",$/gm)].map((m) => m[1]);
  assert.ok(offered.includes("Medical") && offered.length >= 12);
  for (const c of offered.filter((x) => !/^[A-Z]{2}$/.test(x))) {
    assert.ok(CATEGORY_LABELS[c], `missing label for ${c}`);
  }
  assert.equal(categoryLabel("Medical", "en").name, "Medical");
  assert.equal(categoryLabel("Medical", "fr").name, "Santé");
  assert.equal(categoryLabel("Unknown value", "es").name, "Unknown value");
  // Selects must send the stored value, not the translated label.
  assert.match(read("src/routes/dashboard.campaigns.$id.edit.tsx"), /<option key=\{x\} value=\{x\}>/);
  assert.match(read("src/routes/start.tsx"), /set\("category", cat\)/);
});

test("pages read their text from the copy for the chosen language", () => {
  const uses: Array<[string, RegExp]> = [
    ["src/routes/index.tsx", /HOME_COPY\[uiLang\]/],
    ["src/routes/start.tsx", /START_COPY\[uiLang\]/],
    ["src/routes/dashboard.tsx", /DASHBOARD_COPY\[uiLang\]\.nav/],
    ["src/routes/dashboard.index.tsx", /DASHBOARD_COPY\[uiLang\]\.overview/],
    ["src/routes/dashboard.campaigns.index.tsx", /DASHBOARD_COPY\[uiLang\]/],
    ["src/routes/dashboard.donations.tsx", /DASHBOARD_COPY\[uiLang\]\.donations/],
    ["src/routes/dashboard.notifications.tsx", /DASHBOARD_COPY\[uiLang\]\.notifications/],
    ["src/routes/dashboard.withdrawals.tsx", /DASHBOARD_COPY\[uiLang\]/],
    ["src/routes/dashboard.security.tsx", /DASHBOARD_COPY\[uiLang\]\.security/],
    ["src/routes/dashboard.payout-security.tsx", /DASHBOARD_COPY\[uiLang\]\.payout/],
    ["src/routes/dashboard.campaigns.$id.edit.tsx", /DASHBOARD_COPY\[uiLang\]\.edit/],
    ["src/routes/dashboard.campaigns.$id.updates.tsx", /DASHBOARD_COPY\[uiLang\]\.updates/],
  ];
  for (const [file, re] of uses) assert.match(read(file), re, file);
});

test("no English sentence is left hardcoded in the translated pages", () => {
  // JSX text made of at least two plain words, e.g. >Welcome back<
  const jsxText = />\s*[A-Z][a-z]+(?: [A-Za-z'’&]+)+[.!?…]?\s*</;
  const literal = /(?:toast\.\w+|placeholder=|label=|title=)\(?"[A-Z][a-z]+ [a-z]/;
  const files = [
    "src/routes/index.tsx", "src/routes/start.tsx", "src/routes/dashboard.tsx", "src/routes/dashboard.index.tsx",
    "src/routes/dashboard.campaigns.index.tsx", "src/routes/dashboard.donations.tsx", "src/routes/dashboard.notifications.tsx",
    "src/routes/dashboard.withdrawals.tsx", "src/routes/dashboard.security.tsx", "src/routes/dashboard.payout-security.tsx",
    "src/routes/dashboard.campaigns.$id.edit.tsx", "src/routes/dashboard.campaigns.$id.updates.tsx",
  ];
  const hits: string[] = [];
  for (const f of files) {
    read(f).split("\n").forEach((line, i) => {
      if (line.includes("HOME_HERO") || /^\s*(en|fr|es): \{/.test(line)) return; // inline copy tables
      if (jsxText.test(line) || literal.test(line)) hits.push(`${f}:${i + 1} ${line.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(hits, []);
});

test("dates follow the chosen language", () => {
  assert.deepEqual(DATE_LOCALE, { en: "en-CA", fr: "fr-CA", es: "es" });
  for (const f of ["src/routes/dashboard.donations.tsx", "src/routes/dashboard.notifications.tsx", "src/routes/dashboard.withdrawals.tsx"]) {
    assert.ok(!read(f).includes('"en-CA"'), f);
  }
});
