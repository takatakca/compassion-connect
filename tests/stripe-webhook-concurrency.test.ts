import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Source-level regression guards complement (but do not replace) sandbox
// Stripe + database integration tests of delivery order and concurrency.
const source = readFileSync(
  join(process.cwd(), "src/routes/api/public/stripe.webhook.ts"), "utf8",
);
const begin = source.indexOf("async function handleCheckoutCompleted(");
const end = source.indexOf("async function handlePaymentSucceeded(");
const checkout = source.slice(begin, end);

test("Checkout never UPSERTs an existing donation and overwrites newer refund status", () => {
  assert.ok(begin >= 0 && end > begin);
  assert.doesNotMatch(checkout, /from\("donations"\)\.upsert\(/);
  assert.match(checkout, /\.in\("payment_status", \["pending", "failed"\]\)/);
  assert.match(checkout, /\.is\("refund_status", null\)/);
  assert.match(checkout, /\.insert\(donationRecord\)/);
});

test("Checkout amount and live Stripe charge are reconciled before donation writes", () => {
  assert.match(checkout, /checkoutAmountMatches\(amount, tip, s\.currency, s\.amount_total\)/);
  assert.match(checkout, /intent\.amount !== s\.amount_total/);
  assert.match(checkout, /refundState === "full" \? "refunded"/);
});

test("A partially refunded charge must be settled but never treated as fully refunded", () => {
  assert.match(source, /payment_status: "succeeded", refund_status: "partial"/);
  assert.match(source, /payment_status: "refunded", refund_status: "processed"/);
  assert.match(source, /\.neq\("payment_status", "refunded"\)/);
});
