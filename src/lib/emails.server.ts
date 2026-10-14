// Transactional donation confirmations. Server-only: never bundle API keys into the browser.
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
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    // Do not claim a receipt was delivered without a configured sender.
    return false;
  }

  const amount = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" })
    .format(payload.amount);
  const tip = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" })
    .format(payload.platform_tip);
  const text = [
    `Hello ${payload.donor_name},`,
    "",
    "Thank you for supporting a REVERS CANADA fundraiser.",
    `Campaign: ${payload.campaign_title}`,
    `Donation: ${amount}`,
    `Optional platform contribution: ${tip}`,
    `Total charged: ${new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(payload.amount + payload.platform_tip)}`,
    `Confirmation reference: ${payload.receipt_number || payload.donation_id}`,
    "",
    "This is a payment confirmation, not a charitable tax receipt.",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `revers-donation-${payload.donation_id}`,
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: "Your REVERS CANADA donation confirmation",
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      console.error("[email] Donation confirmation provider failed", response.status);
      return false;
    }
    return true;
  } catch {
    // Email delivery must not prevent a valid Stripe payment from being recorded.
    console.error("[email] Donation confirmation delivery unavailable");
    return false;
  }
}
