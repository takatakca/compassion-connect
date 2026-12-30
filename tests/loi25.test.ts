// Loi 25 (Québec) — source-level checks that the fleet directive of 2026-12-06 holds.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (p: string) => readFileSync(join(root, p), "utf8");

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|html|css)$/.test(name)) out.push(p);
  }
  return out;
}

test("privacy policy exists in French and English and names the person in charge", () => {
  const src = read("src/routes/privacy.tsx");
  assert.match(src, /PRIVACY_OFFICER = "Pierre Lévesque"/);
  assert.match(src, /const fr: Copy/);
  assert.match(src, /const en: Copy/);
  assert.match(src, /Commission d'accès à l'information/);
  assert.ok(!/placeholder/i.test(src), "no placeholder legal copy");
  for (const word of ["Consulter", "corriger", "suppression", "Retirer votre consentement"]) {
    assert.ok(src.includes(word), `right missing in French copy: ${word}`);
  }
});

test("privacy policy is linked from the footer of every page, with a translated label", () => {
  const chrome = read("src/components/SiteChrome.tsx");
  assert.match(chrome, /to: "\/privacy", label: t\("footer\.privacy"\)/);
  const i18n = read("src/lib/i18n.tsx");
  assert.match(i18n, /privacy: "Confidentialité"/);
  assert.match(i18n, /privacy: "Privacy"/);
});

test("privacy requests have a dedicated contact topic accepted by code and database", () => {
  assert.match(read("src/lib/contact.ts"), /"privacy",?\s*\] as const/);
  assert.match(read("supabase/schema-phase8c-contact.sql"), /'mentorship','privacy'\)/);
  assert.match(read("supabase/contact-privacy-topic.sql"), /'mentorship','privacy'\)/);
  assert.match(read("src/lib/copy/support.ts"), /privacy: "Confidentialité/);
});

test("no analytics or tracking script is loaded (nothing to consent to)", () => {
  const banned = /googletagmanager|google-analytics|gtag\(|fbq\(|hotjar|clarity\.ms|plausible\.io|posthog|segment\.com|doubleclick/i;
  const files = walk(join(root, "src"));
  assert.deepEqual(files.filter((f) => banned.test(readFileSync(f, "utf8"))), []);
  // The only cookie written by the app is the sidebar open/closed display preference.
  const cookieWriters = files
    .filter((f) => /document\.cookie\s*=/.test(readFileSync(f, "utf8")))
    .map((f) => f.slice(root.length));
  assert.deepEqual(cookieWriters, ["src/components/ui/sidebar.tsx"]);
});

test("the policy declares what the code really collects and shares", () => {
  const src = read("src/routes/privacy.tsx");
  // IP is read for rate limiting and sent to Turnstile: it must be declared.
  assert.match(read("src/lib/donations.functions.ts"), /getRequestIP/);
  assert.match(src, /adresse IP/);
  assert.match(src, /Stripe/);
  assert.match(src, /Cloudflare/);
  assert.match(src, /extérieur du Québec/);
  assert.ok(!/analytics history|basic analytics/i.test(src));
});

// --- 2026-12-11 (suite) : espagnol, libre-service, mentions sous les formulaires, conditions en français ---
import { deletionRequestMessage, DELETION_MARKER, exportFileName, stripInternal } from "../src/lib/account-data";

test("language choice offers French, English and Spanish, remembered and defaulting to French per audit #12", () => {
  const i18n = read("src/lib/i18n.tsx");
  assert.match(i18n, /UI_LANGS: readonly UiLang\[\] = \["fr", "en", "es"\]/);
  assert.match(i18n, /stored === "en" \|\| stored === "fr" \|\| stored === "es"/);
  assert.ok(i18n.includes('useState<UiLang>("fr")'));
  assert.doesNotMatch(i18n, /navigator\.language/);
  assert.match(i18n, /localStorage\.setItem\("revers-lang", l\)/);
  assert.match(read("src/components/SiteChrome.tsx"), /UI_LANGS\.map/);
});

test("the essentials exist in Spanish: navigation, donation path, privacy policy", () => {
  assert.match(read("src/lib/i18n.tsx"), /startFundraiser: "Crear una colecta"/);
  assert.match(read("src/routes/fundraiser.$id.tsx"), /es: \{ amount: "Importe \(CAD\)"/);
  const privacy = read("src/routes/privacy.tsx");
  assert.match(privacy, /const es: Copy/);
  assert.match(privacy, /Record<UiLang, Copy> = \{ fr, en, es \}/);
});

test("the three policy versions have the same structure", () => {
  const src = read("src/routes/privacy.tsx");
  const count = (name: string) => {
    const start = src.indexOf(`const ${name}: Copy`);
    const end = src.indexOf("\n};", start);
    const block = src.slice(start, end);
    return { h: (block.match(/\n      h: /g) ?? []).length, li: (block.match(/\n      li: /g) ?? []).length };
  };
  assert.deepEqual(count("en"), count("fr"));
  assert.deepEqual(count("es"), count("fr"));
  assert.equal(count("fr").h, 7);
});

test("every form that collects personal information states its purpose and links the policy", () => {
  for (const [file, purpose] of [
    ["src/routes/signup.tsx", "signup"],
    ["src/routes/fundraiser.$id.tsx", "donation"],
    ["src/routes/contact.tsx", "contact"],
  ]) {
    assert.match(read(file), new RegExp(`<PrivacyNotice purpose="${purpose}" />`), file);
  }
  const notice = read("src/components/PrivacyNotice.tsx");
  assert.match(notice, /to="\/privacy"/);
  for (const l of ["fr: {", "en: {", "es: {"]) assert.ok(notice.includes(l));
});

test("terms of service exist in French and no longer carry placeholder copy", () => {
  const terms = read("src/routes/terms.tsx");
  assert.match(terms, /Conditions d'utilisation/);
  assert.match(terms, /aucuns frais de plateforme/);
  assert.ok(!/placeholder/i.test(terms));
});

test("self-service: export and deletion request are real, authenticated server functions", () => {
  const fn = read("src/lib/privacy.functions.ts");
  assert.match(fn, /export const exportMyData/);
  assert.match(fn, /export const requestAccountDeletion/);
  assert.equal((fn.match(/await getAuthedUser\(\)/g) ?? []).length, 2);
  assert.ok(!/deleteUser|\.delete\(\)/.test(fn), "deletion is a reviewed request, never an instant wipe of financial records");
  const page = read("src/routes/dashboard.security.tsx");
  assert.match(page, /<AccountDataSection \/>/);
  assert.ok(!page.includes("Account review requested"), "the fake review button is gone");
});

test("account-data helpers", () => {
  assert.deepEqual(stripInternal({ email: "a@b.co", fraud_score: 9, admin_notes: "x" }), { email: "a@b.co" });
  const m = deletionRequestMessage("u-1", "  please\n remove  ");
  assert.equal(m, `${DELETION_MARKER} user=u-1 — please remove`);
  assert.equal(deletionRequestMessage("u-1", ""), `${DELETION_MARKER} user=u-1`);
  assert.equal(exportFileName(new Date("2026-12-11T10:00:00Z")), "revers-canada-mes-renseignements-2026-12-11.json");
});

test("verification rejection notification does not disclose administrative notes", () => {
  const source = read("src/lib/verification.functions.ts");
  const notification = source.match(/await notifyUser\(current\.user_id, "verification\.update", "Verification rejected",[\s\S]*?\);/);
  assert.ok(notification, "rejection notification must remain present");
  assert.match(notification[0], /`Your \$\{current\.type\} verification was rejected\.`/);
  assert.doesNotMatch(notification[0], /admin_notes/);
  assert.match(source, /metadata: \{ type: current\.type, notes: data\.admin_notes \}/);
});
