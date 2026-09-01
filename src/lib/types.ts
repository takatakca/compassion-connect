export type CampaignStatus = "draft" | "pending" | "active" | "suspended" | "completed";
export type Urgency = "normal" | "urgent" | "critical";

export interface Campaign {
  id: string;
  organizer_id?: string | null;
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
  beneficiary_name?: string | null;
  organizer_name?: string;
  /** Portrait of the father / organizer for editorial cards. */
  organizer_avatar_url?: string;
  /** One-line human context: "Father of two · Montréal". */
  organizer_context?: string;
  /** Short plain-language need label: "Custody & legal costs". */
  need_label?: string;

  organizer_email?: string | null;
  organizer_phone?: string | null;
  organizer_relationship?: string | null;
  deadline?: string | null;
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

export interface CampaignUpdate {
  id: string;
  campaign_id: string;
  title: string;
  content: string;
  created_at: string;
}

export const CATEGORIES = [
  "Medical",
  "Emergency",
  "Funeral & Memorial",
  "Family Support",
  "Education",
  "Animal Support",
  "Business Recovery",
  "Community Projects",
  "Nonprofit",
  "Creative Projects",
  "Disaster Relief",
  "Housing Support",
] as const;

export const BENEFICIARY_TYPES = [
  { value: "myself", label: "Myself" },
  { value: "someone_else", label: "Someone else" },
  { value: "family", label: "A family" },
  { value: "nonprofit", label: "A nonprofit" },
  { value: "community", label: "A community project" },
  { value: "business", label: "A business recovery" },
] as const;

export const PROVINCES = [
  "AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT",
] as const;

export const PLACEHOLDER_COVER =
  "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=1200&q=80";
