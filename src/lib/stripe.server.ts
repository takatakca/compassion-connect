// Server-only Stripe client.
import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY;
export const stripeConfigured = Boolean(key);
export const stripe: Stripe | null = stripeConfigured
  ? new Stripe(key!, { apiVersion: "2024-10-28.acacia" as Stripe.LatestApiVersion })
  : null;

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "";
export const APP_URL = process.env.APP_URL || process.env.VITE_APP_URL || "http://localhost:3000";
