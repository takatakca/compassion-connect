// Server-only Stripe client.
import Stripe from "stripe";
import { stripeKeyAllowed, stripeKeyMode } from "@/lib/stripe-mode";

const key = process.env.STRIPE_SECRET_KEY;
// LIVE only in production: a test key leaves payments disabled instead of half-working.
export const stripeConfigured = Boolean(key) && stripeKeyAllowed(key, process.env.NODE_ENV);
if (key && !stripeConfigured) {
  console.error(`[stripe] Key refused (mode=${stripeKeyMode(key)}); production requires a live key`);
}
export const stripe: Stripe | null = stripeConfigured
  ? new Stripe(key!)
  : null;

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";
export const APP_URL = process.env.APP_URL || process.env.VITE_APP_URL || "http://localhost:3000";
