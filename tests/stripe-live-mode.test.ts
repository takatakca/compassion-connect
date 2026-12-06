import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { acceptEventLivemode, stripeKeyAllowed, stripeKeyMode } from "../src/lib/stripe-mode";

test("key mode detection", () => {
  assert.equal(stripeKeyMode("sk_live_x"), "live");
  assert.equal(stripeKeyMode("rk_live_x"), "live");
  assert.equal(stripeKeyMode("sk_test_x"), "test");
  assert.equal(stripeKeyMode("pk_live_x"), "unknown");
  assert.equal(stripeKeyMode(undefined), "unknown");
});

test("production accepts only live secret keys", () => {
  assert.equal(stripeKeyAllowed("sk_live_x", "production"), true);
  assert.equal(stripeKeyAllowed("sk_test_x", "production"), false);
  assert.equal(stripeKeyAllowed("pk_live_x", "production"), false);
  assert.equal(stripeKeyAllowed("sk_test_x", "development"), true);
});

test("production ignores test-mode events", () => {
  assert.equal(acceptEventLivemode(false, "production"), false);
  assert.equal(acceptEventLivemode(true, "production"), true);
  assert.equal(acceptEventLivemode(false, undefined), true);
});

test("webhook applies the livemode guard after signature and before any write", () => {
  const src = readFileSync(new URL("../src/routes/api/public/stripe.webhook.ts", import.meta.url), "utf8");
  const sig = src.indexOf("constructEvent(");
  const guard = src.indexOf("acceptEventLivemode(event.livemode");
  const firstWrite = src.indexOf("HANDLED_EVENTS.has(event.type)");
  assert.ok(sig > 0 && guard > sig && guard < firstWrite);
});
