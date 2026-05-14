// Placeholder for transactional email integration (Resend / Postmark).
// TODO(phase 4): wire to a real provider once domain DNS is configured.

export interface DonationReceiptPayload {
  to: string;
  donor_name: string;
  amount: number;
  platform_tip: number;
  campaign_title: string;
  receipt_number: string;
  donation_id: string;
}

export async function sendDonationReceiptPlaceholder(payload: DonationReceiptPayload): Promise<void> {
  // TODO: integrate with Resend / Postmark. For now we just log.
  // Example future call:
  //   await resend.emails.send({ from: "receipts@reverscanada.ca", to: payload.to, subject: ..., html: ... });
  console.log("[email:placeholder] donation receipt", {
    to: payload.to,
    receipt: payload.receipt_number,
    amount: payload.amount,
    campaign: payload.campaign_title,
  });
}
