// Fleet rule (2026-12-05): LIVE only. In production the app refuses Stripe test keys
// and ignores test-mode events, so no test payment can ever be recorded as a donation.
export type StripeKeyMode = "live" | "test" | "unknown";

export function stripeKeyMode(key: string | undefined | null): StripeKeyMode {
  if (!key) return "unknown";
  if (/^(sk|rk)_live_/.test(key)) return "live";
  if (/^(sk|rk)_test_/.test(key)) return "test";
  return "unknown";
}

export function stripeKeyAllowed(key: string | undefined | null, nodeEnv: string | undefined): boolean {
  const mode = stripeKeyMode(key);
  if (nodeEnv === "production") return mode === "live";
  return mode !== "unknown";
}

export function acceptEventLivemode(livemode: boolean, nodeEnv: string | undefined): boolean {
  return nodeEnv === "production" ? livemode === true : true;
}
