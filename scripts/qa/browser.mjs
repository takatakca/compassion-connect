// Run against a fresh, isolated PostgreSQL fixture only (see README).
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";
import pg from "pg";
import { monitor } from "../monitor.mjs";
import { chromium } from "playwright-core";

const db = new pg.Client({
  host: "127.0.0.1",
  port: 54396,
  database: "postgres",
  user: "postgres",
});
await db.connect();
await db.query(
  "select public.ci_assert((select count(*)=3 from public.contact_requests where email='local@example.invalid'),'fixture required')",
);
await db.query("set role service_role");
// Stand in only for the Supabase REST transport. Run the actual constraints and trigger.
const api = createServer(async (req, res) => {
  res.setHeader("content-type", "application/json");
  if (req.method === "GET") return res.end("[]");
  if (req.method !== "POST" || !req.url.startsWith("/rest/v1/contact_requests?")) {
    res.writeHead(404);
    return res.end("{}");
  }
  let body = "";
  for await (const part of req) body += part;
  const row = JSON.parse(body);
  try {
    const { rows } = await db.query(
      "insert into public.contact_requests (topic,name,email,message,consent_version,consent_language,requester_id) values ($1,$2,$3,$4,$5,$6,$7) returning id,created_at",
      [
        row.topic,
        row.name,
        row.email,
        row.message,
        row.consent_version,
        row.consent_language,
        row.requester_id,
      ],
    );
    res.writeHead(201);
    res.end(JSON.stringify(rows[0]));
  } catch {
    res.writeHead(400);
    res.end('{"message":"rejected"}');
  }
});
await new Promise((resolve) => api.listen(54397, "127.0.0.1", resolve));
const site = "http://127.0.0.1:4173";
const app = spawn(process.execPath, [".output/server/index.mjs"], {
  stdio: "inherit",
  env: {
    HOST: "127.0.0.1",
    PORT: "4173",
    SUPABASE_URL: "http://127.0.0.1:54397",
    SUPABASE_SERVICE_ROLE_KEY: "synthetic-local-only",
  },
});
let browser;
try {
  for (let i = 0; i < 50; i++) {
    if (
      await fetch(site + "/api/health")
        .then((r) => r.ok)
        .catch(() => false)
    )
      break;
    await delay(150);
  }
  if (process.env.EXPECTED_SHA) assert.ok(await monitor(site, process.env.EXPECTED_SHA));
  browser = await chromium.launch({
    executablePath: process.env.CHROME_BIN,
    args: ["--disable-dev-shm-usage"],
  });
  console.log("Chromium", browser.version());
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: "en-CA",
  });
  await context.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(site + "/")
      ? route.continue()
      : route.abort(),
  );
  await context.addInitScript(() => {
    window.lcp = 0;
    new PerformanceObserver((list) => {
      window.lcp = list.getEntries().at(-1).startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const violations = [];
  for (const lang of ["fr", "en", "es"]) {
    if (lang !== "fr") {
      await page.locator("header button[aria-expanded]").last().click();
      await page.locator('header button[lang="' + lang + '"]:visible').click();
      console.log(
        "Switch",
        lang,
        await page.evaluate(() => [
          localStorage.getItem("revers-lang"),
          document.documentElement.lang,
        ]),
      );
      await page.waitForSelector("html[lang=" + lang + "] main");
    }
    for (const path of [
      "/get-help",
      "/contact?topic=help",
      "/results",
      "/privacy",
      "/ventures",
      "/",
    ]) {
      const response = await page.goto(site + path);
      assert.equal(response.status(), 200);
      await page.waitForSelector("html[lang=" + lang + "] main");
      await page.waitForTimeout(850);
      assert.doesNotMatch(await page.innerText("body"), /\b(nav|card|footer)\.\w+/);
      const perf = await page.evaluate(() => [window.lcp, document.documentElement.scrollWidth]);
      await page.addScriptTag({
        path: createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
      });
      const issues = await page.evaluate(async () =>
        (
          await window.axe.run({
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          })
        ).violations.map((v) => [v.id, v.impact, v.nodes.map((n) => n.target)]),
      );
      console.log(lang, path, perf, JSON.stringify(issues));
      assert.equal(perf[1], 390);
      assert.ok(perf[0] > 0 && perf[0] < 2500);
      violations.push(...issues);
      await page.setViewportSize({ width: 320, height: 800 });
      await page.evaluate(() => (document.documentElement.style.fontSize = "125%"));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth);
      if (overflow > 320) violations.push([path, lang, "overflow", overflow]);
      await page.setViewportSize({ width: 390, height: 844 });
    }
    await page.goto(site + "/get-help");
    await page.waitForSelector("html[lang=" + lang + "] main");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForSelector("main:focus");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForURL(site + "/contact?topic=help");
    await page.fill("[name=email]", lang + "@example.invalid");
    await page.fill("[name=message]", "Synthetic request");
    await page.click("button[type=submit]");
    assert.equal(
      await page.locator("[name=consent]").evaluate((el) => el.validity.valueMissing),
      true,
    );
    await page.check("[name=consent]");
    await page.click("button[type=submit]");
    const id = await page.innerText("main [role=status] code");
    const result = await db.query(
      "select consent_language, consent_version, topic, phone, requester_id, name from public.contact_requests where id=$1",
      [id],
    );
    assert.deepEqual(result.rows, [
      {
        consent_language: lang,
        consent_version: "contact-2026-12-29",
        topic: "help",
        phone: null,
        requester_id: null,
        name: "",
      },
    ]);
    console.log("Receipt", lang, id);
  }
  await page.goto(site + "/contact?topic=help");
  await page.fill("[name=email]", "local@example.invalid");
  await page.fill("[name=message]", "Rejected by the fixture rate limit");
  await page.check("[name=consent]");
  await page.click("button[type=submit]");
  await page.waitForSelector("main [role=alert]");
  assert.equal(await page.locator("main code").count(), 0);
  assert.deepEqual(errors, []);
  assert.deepEqual(violations, []);
} finally {
  await browser?.close();
  app.kill();
  api.close();
  await db.end();
}
