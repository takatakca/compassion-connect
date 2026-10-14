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
