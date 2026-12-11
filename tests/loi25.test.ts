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
  assert.match(read("src/lib/contact.functions.ts"), /"privacy"\] as const/);
  assert.match(read("supabase/schema-phase8c-contact.sql"), /'mentorship','privacy'\)/);
  assert.match(read("supabase/contact-privacy-topic.sql"), /'mentorship','privacy'\)/);
  assert.match(read("src/routes/contact.tsx"), /privacy: \{ en: /);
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
