/**
 * Pure, deterministic payment-state transitions used by the Stripe webhook.
 * Stripe events may arrive late or out of order, including after a refund.
 */
export type RefundState = "none" | "partial" | "full";
export function classifyRefund(refundedCents: number, chargedCents: number): RefundState {
  if (!Number.isFinite(refundedCents) || !Number.isFinite(chargedCents) || chargedCents <= 0) return "none";
  if (refundedCents <= 0) return "none";
  return refundedCents >= chargedCents ? "full" : "partial";
}

export function canSetPaid(paymentStatus: string | null | undefined, refundStatus?: string | null): boolean {
  return paymentStatus !== "succeeded" && paymentStatus !== "refunded"
    && refundStatus !== "partial" && refundStatus !== "processed";
}

export function canSetFailed(paymentStatus: string | null | undefined): boolean {
  return paymentStatus === "pending" || paymentStatus === "failed";
}

/** Stripe CAD amounts are always expressed in cents. Reject fractional cents. */
export function isCadCents(value: number): boolean {
  return Number.isFinite(value)
    && Math.abs(value * 100 - Math.round(value * 100)) < 0.0000001;
}


/** Cross-check server-created checkout metadata against Stripe's charged CAD cents.
 * Never use unverified metadata as the financial ledger amount.
 */
export function checkoutAmountMatches(
  amount: number, tip: number, currency: string | null | undefined, totalCents: number | null | undefined,
): boolean {
  if (currency?.toLowerCase() !== "cad" || !Number.isSafeInteger(totalCents)
    || !Number.isFinite(amount) || amount <= 0 || !isCadCents(amount)
    || !Number.isFinite(tip) || tip < 0 || !isCadCents(tip)) return false;
  const expected = Math.round(amount * 100) + Math.round(tip * 100);
  return Number.isSafeInteger(expected) && expected === totalCents;
}
