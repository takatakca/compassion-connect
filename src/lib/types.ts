export type CampaignStatus = "draft" | "pending" | "active" | "suspended" | "completed";
export type Urgency = "normal" | "urgent" | "critical";

export interface Campaign {
  id: string;
  organizer_id?: string;
  title: string;
  story: string;
  category: string;
  goal_amount: number;
  raised_amount: number;
  city: string;
  province: string;
  cover_image_url: string;
  urgency: Urgency;
  status: CampaignStatus;
  featured: boolean;
  donation_count: number;
  beneficiary_type?: string;
  organizer_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface Donation {
  id: string;
  campaign_id: string;
  donor_name: string;
  donor_email?: string;
  amount: number;
  platform_tip?: number;
  processing_fee?: number;
  message?: string;
  anonymous?: boolean;
  payment_status?: string;
  created_at: string;
}

export const CATEGORIES = [
  "Medical",
  "Memorial",
  "Emergency",
  "Family",
  "Community",
  "Animals",
  "Business",
  "Education",
  "Sports",
  "Volunteer",
] as const;

export const PROVINCES = [
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
] as const;
