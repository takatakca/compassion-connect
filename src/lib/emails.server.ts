// Transactional donation confirmations. Server-only: never bundle credentials into the browser.
import { sendSmtp, smtpConfigFromEnv } from "@/lib/smtp.server";

export interface DonationReceiptPayload {
  to: string;
  donor_name: string;
  amount: number;
  platform_tip: number;
  campaign_title: string;
  receipt_number: string;
  donation_id: string;
}

export async function sendDonationReceipt(payload: DonationReceiptPayload): Promise<boolean> {
  // Fleet rule: SMTP only (existing service). Resend is refused.
  const config = smtpConfigFromEnv();
  const from = process.env.SMTP_FROM_EMAIL;
  if (!config || !from) {
    // Do not claim a receipt was delivered without a configured sender.
    return false;
  }

  const cad = (n: number) =>
    new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n);
  const text = [
    `Hello ${payload.donor_name},`,
    "",
    "Thank you for supporting a REVERS CANADA fundraiser.",
    `Campaign: ${payload.campaign_title}`,
    `Donation: ${cad(payload.amount)}`,
    `Optional platform contribution: ${cad(payload.platform_tip)}`,
    `Total charged: ${cad(payload.amount + payload.platform_tip)}`,
    `Confirmation reference: ${payload.receipt_number || payload.donation_id}`,
    "",
    "This is a payment confirmation, not a charitable tax receipt.",
  ].join("\n");

  try {
    await sendSmtp(config, {
      from,
      to: payload.to,
      subject: "Your REVERS CANADA donation confirmation",
      text,
      // Same Message-ID on webhook retries (replaces the provider idempotency key).
      messageId: `revers-donation-${payload.donation_id}`,
    });
    return true;
  } catch {
    // Email delivery must not prevent a valid Stripe payment from being recorded.
    // No donor data or SMTP detail in logs.
    console.error("[email] Donation confirmation delivery unavailable");
    return false;
  }
}
