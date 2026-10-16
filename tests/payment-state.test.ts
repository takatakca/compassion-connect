import test from "node:test";
import assert from "node:assert/strict";
import { canSetPaid, canSetFailed, classifyRefund, isCadCents, checkoutAmountMatches } from "../src/lib/payment-state";

test("full and partial Stripe refunds are not conflated", () => {
  assert.equal(classifyRefund(0, 10000), "none");
  assert.equal(classifyRefund(2500, 10000), "partial");
  assert.equal(classifyRefund(10000, 10000), "full");
  assert.equal(classifyRefund(15000, 10000), "full");
});

test("late payment success cannot undo an already refunded donation", () => {
  assert.equal(canSetPaid("refunded", "processed"), false);
  assert.equal(canSetPaid("succeeded", null), false);
  assert.equal(canSetPaid("pending", "partial"), false);
  assert.equal(canSetPaid("pending", null), true);
  assert.equal(canSetPaid("failed", null), true);
});

test("late payment failures cannot downgrade a success or refund", () => {
  assert.equal(canSetFailed("succeeded"), false);
  assert.equal(canSetFailed("refunded"), false);
  assert.equal(canSetFailed("pending"), true);
  assert.equal(canSetFailed("failed"), true);
});

test("CAD amounts reject fractional cents", () => {
  assert.equal(isCadCents(10), true);
  assert.equal(isCadCents(10.01), true);
  assert.equal(isCadCents(1.99), true);
  assert.equal(isCadCents(10.005), false);
  assert.equal(isCadCents(-1.999), false);
  assert.equal(isCadCents(Number.NaN), false);
  assert.equal(isCadCents(Infinity), false);
});


test("Stripe CAD totals must match ledger values in exact cents", () => {
  assert.equal(checkoutAmountMatches(25.99, 2.01, "cad", 2800), true);
  assert.equal(checkoutAmountMatches(25.99, 2.01, "CAD", 2800), true);
  assert.equal(checkoutAmountMatches(25.99, 2.01, "usd", 2800), false);
  assert.equal(checkoutAmountMatches(25.99, 2.01, "cad", 2799), false);
  assert.equal(checkoutAmountMatches(25.99, 2.01, "cad", null), false);
  assert.equal(checkoutAmountMatches(25.999, 2.01, "cad", 2801), false);
  assert.equal(checkoutAmountMatches(25.99, -1, "cad", 2499), false);
  assert.equal(checkoutAmountMatches(NaN, 2.01, "cad", 2800), false);
  assert.equal(checkoutAmountMatches(25.99, 2.01, "cad", 28.0), false);
});
