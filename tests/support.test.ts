import test from "node:test";
import assert from "node:assert/strict";
import { contactInput, contactRecord, CONTACT_NOTICE, TOPICS } from "../src/lib/contact";
import { SUPPORT, RESOURCE_URLS } from "../src/lib/copy/support";
import { collectAccountData } from "../src/lib/account-export";
import { monitor } from "../scripts/monitor.mjs";
import { readFileSync } from "node:fs";

const sample = {
  topic: "help",
  language: "fr",
  email: "test@example.invalid",
  message: "  Aide CV  ",
  consent: true,
  notice: CONTACT_NOTICE,
  website: "",
};

test("contact requires specific affirmative consent and rejects unexpected or sensitive fields", () => {
  for (const bad of [
    { consent: false },
    { consent: "true" },
    { consent: undefined },
    { language: "de" },
    { notice: "obsolete" },
    { topic: "other" },
    { phone: "123" },
    { name: "guest" },
    { requester_id: "someone" },
    { website: "robot" },
    { message: " " },
    { message: "x".repeat(501) },
    { message: " [account-deletion-request] user=foo" },
    { email: "invalid" },
  ]) {
    assert.equal(contactInput.safeParse({ ...sample, ...bad }).success, false, JSON.stringify(bad));
  }
});
test("only the approved fields reach storage", () => {
  assert.deepEqual(contactRecord(contactInput.parse(sample), null), {
    topic: "help",
    email: sample.email,
    message: "Aide CV",
    name: "",
    consent_language: "fr",
    consent_version: CONTACT_NOTICE,
    requester_id: null,
  });
});
test("typing another person's email cannot put a new guest message in that person's export", async () => {
  const rows = [null, "other", "me"].map((requester_id, i) => ({
    id: String(i),
    requester_id,
    consent_version: CONTACT_NOTICE,
    email: sample.email,
  }));
  const { sections } = await collectAccountData(
    { id: "me", confirmedEmail: sample.email },
    async (table, _, __, after) => ({ rows: table === "contact_requests" && !after ? rows : [] }),
  );
  assert.deepEqual(sections.contact_requests, [rows[2]]);
});
test("support translations include every topic, five pillars, directory, results and no blanks", () => {
  function leaves(value: unknown): string[] {
    return typeof value === "string" ? [value] : Object.values(value as object).flatMap(leaves);
  }
  assert.deepEqual(Object.keys(SUPPORT).sort(), ["en", "es", "fr"]);
  for (const c of Object.values(SUPPORT)) {
    assert.deepEqual(Object.keys(c.topics).sort(), [...TOPICS].sort());
    assert.equal(c.pillars.length, 5);
    assert.equal(c.resources.length, RESOURCE_URLS.length);
    assert.equal(c.metrics.length, 3);
    assert.equal(leaves(c).length, leaves(SUPPORT.fr).length);
    assert.ok(leaves(c).every((s) => s.trim()));
  }
  assert.match(
    readFileSync("src/routes/__root.tsx", "utf8"),
    /<LangProvider>[\s\S]*<SiteHeader \/>[\s\S]*<Outlet \/>[\s\S]*<SiteFooter \/>[\s\S]*<\/LangProvider>/,
  );
});
test("three checks require the exact revision and emit alerts for wrong apps, redirects and timeouts", async () => {
  const sha = "a".repeat(40);
  for (const mode of ["ok", "different", "404", "timeout", "redirect", "wrong page"]) {
    const log: string[] = [];
    const ok = await monitor(
      "https://example.invalid",
      sha,
      async (url: URL) => {
        if (url.pathname === "/api/health") {
          if (mode === "timeout") throw Error("timeout");
          return Response.json(
            { status: "ok", revision: mode === "different" ? "b".repeat(40) : sha },
            { status: mode === "404" ? 404 : 200 },
          );
        }
        return new Response(mode === "wrong page" ? "other" : "<main>REVERS topic=help</main>", {
          headers: { "content-type": "text/html" },
          status: mode === "redirect" ? 302 : 200,
        });
      },
      (line: string) => log.push(line),
    );
    assert.equal(ok, mode === "ok");
    assert.equal(JSON.parse(log[0]).checks.length, 3);
    assert.equal(JSON.parse(log[0]).level, ok ? "OK" : "ALERT");
  }
});
