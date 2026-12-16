// The three offered languages must cover the same keys on the home page,
// the fundraiser creation flow and the dashboard, and the pages must use them.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { HOME_COPY, CATEGORY_LABELS, categoryLabel } from "../src/lib/copy/home";
import { START_COPY } from "../src/lib/copy/start";
import { DASHBOARD_COPY, DATE_LOCALE } from "../src/lib/copy/dashboard";
import { PUBLIC_COPY } from "../src/lib/copy/public";
import { INFO_COPY } from "../src/lib/copy/info";
import { ERROR_COPY, localizeError } from "../src/lib/copy/errors";
import { readdirSync } from "node:fs";

const root = new URL("..", import.meta.url).pathname;
const INFO_PAGES = ["about", "help", "how-it-works", "categories", "pricing", "trust-safety", "security", "fundraising-tips"];
const POLICY_PAGES = ["refund-policy", "donor-protection", "payout-policy", "verification-policy", "community-guidelines", "fraud-prevention"];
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

for (const [name, copy] of Object.entries({ home: HOME_COPY, start: START_COPY, dashboard: DASHBOARD_COPY, public: PUBLIC_COPY, info: INFO_COPY })) {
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
  for (const copy of [HOME_COPY, START_COPY, DASHBOARD_COPY, PUBLIC_COPY, INFO_COPY]) {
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
    ["src/routes/browse.tsx", /PUBLIC_COPY\[uiLang\]\.browse/],
    ["src/routes/login.tsx", /PUBLIC_COPY\[uiLang\]\.login/],
    ["src/routes/signup.tsx", /PUBLIC_COPY\[uiLang\]\.signup/],
    ["src/routes/donation.success.tsx", /PUBLIC_COPY\[uiLang\]\.donation/],
    ["src/routes/donation.cancel.tsx", /PUBLIC_COPY\[uiLang\]\.donation/],
    ["src/routes/fundraiser.$id.tsx", /PUBLIC_COPY\[uiLang\]\.donation/],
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
    "src/routes/browse.tsx", "src/routes/login.tsx", "src/routes/signup.tsx",
    "src/routes/donation.success.tsx", "src/routes/donation.cancel.tsx",
    ...INFO_PAGES.map((n) => `src/routes/${n}.tsx`),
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

test("server error messages: every translated message still exists in the server code", () => {
  const dir = join(root, "src/lib");
  const sources = readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => readFileSync(join(dir, f), "utf8")).join("\n")
    + readdirSync(join(root, "src/routes")).filter((f) => f.startsWith("auth.")).map((f) => read(`src/routes/${f}`)).join("\n");
  const stale = Object.keys(ERROR_COPY).filter((k) => !sources.includes(`"${k}"`));
  assert.deepEqual(stale, []);
  for (const [k, v] of Object.entries(ERROR_COPY)) {
    assert.ok(v.fr.trim() && v.es.trim(), k);
    assert.notEqual(v.fr, k);
  }
});

test("server error messages: what a visitor can trigger is covered, and nothing else is altered", () => {
  // Messages returned by the functions behind sign-up, sign-in codes, fundraiser creation, donation and withdrawal.
  const files = ["src/lib/fundraiser-review.ts", "src/lib/drafts.functions.ts", "src/lib/auth-security.functions.ts", "src/lib/withdrawals.functions.ts", "src/lib/donations.functions.ts"];
  const adminOnly = /refund ID|Stripe refund|Stripe has not|verified Stripe payment|Unable to record verified refund|Unable to update refund|Refund request not found|processed refund|rejected refund|Only completed donations|Withdrawal (not found|was changed)|approved or paid withdrawal|Forbidden — admin/;
  const missing: string[] = [];
  for (const f of files) {
    for (const m of read(f).matchAll(/(?:error: |return |refine\(Boolean, )"([A-Z][^"]{6,})"/g)) {
      if (!ERROR_COPY[m[1]] && !adminOnly.test(m[1])) missing.push(`${f}: ${m[1]}`);
    }
  }
  assert.deepEqual(missing, []);
  assert.equal(localizeError("City is required", "en"), "City is required");
  assert.equal(localizeError("City is required", "fr"), "La ville est obligatoire.");
  assert.equal(localizeError("City is required", "es"), "La ciudad es obligatoria.");
  assert.equal(localizeError("Some provider message", "fr"), "Some provider message");
  assert.equal(localizeError(undefined, "fr"), "");
});

test("the identity-document page and the server messages themselves are untouched", () => {
  assert.ok(!read("src/routes/dashboard.verification.tsx").includes("localizeError"));
  assert.ok(!read("src/routes/dashboard.verification.tsx").includes("@/lib/copy"));
  assert.match(read("src/lib/fundraiser-review.ts"), /return "City is required"/);
});

test("information pages use the copy for the chosen language", () => {
  for (const n of INFO_PAGES) {
    const src = read(`src/routes/${n}.tsx`);
    assert.match(src, /INFO_COPY\[uiLang\]\./, n);
    assert.match(src, /lang=\{uiLang\}/, n);
  }
  // Same number of FAQ entries, steps and sections in every language.
  for (const l of ["fr", "es"] as const) {
    assert.equal(INFO_COPY[l].help.faq.length, INFO_COPY.en.help.faq.length);
    assert.equal(INFO_COPY[l].how.steps.length, INFO_COPY.en.how.steps.length);
    assert.equal(INFO_COPY[l].trust.sections.length, 6);
  }
});

test("fee wording agrees everywhere: no platform fee", () => {
  for (const l of ["en", "fr", "es"] as const) {
    const fee = INFO_COPY[l].help.faq[1][1];
    assert.ok(/no platform fee|aucuns frais de plateforme|no cobra tarifa de plataforma/.test(fee), l);
  }
  assert.ok(!JSON.stringify(INFO_COPY.en).includes("transparent platform fee plus"));
});

test("the six policy pages are left in their approved-pending state (not translated here)", () => {
  for (const n of POLICY_PAGES) {
    const src = read(`src/routes/${n}.tsx`);
    assert.ok(!src.includes("@/lib/copy"), n);
    assert.ok(!src.includes("useI18n"), n);
  }
});

test("operator setup notes are not shown on the public security page", () => {
  const src = read("src/routes/security.tsx");
  assert.ok(!/TURNSTILE_SECRET_KEY|dash\.cloudflare\.com/.test(src));
});
