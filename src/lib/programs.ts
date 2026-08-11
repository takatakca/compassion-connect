// REVERS CANADA — program pillars and shared vocabulary (Phase 8).
// Crowdfunding is one tool inside the father-support mission.

export const PROGRAMS = [
  { key: "fathers", name: "Father Support", href: "/programs/fathers", blurb: "Case support, navigation and referrals for fathers." },
  { key: "family", name: "Family & Children", href: "/programs/fathers", blurb: "Activities, school, sports and everyday family needs." },
  { key: "fund", name: "Fathers Fund", href: "/browse", blurb: "Purpose-specific fundraising for approved needs." },
  { key: "community", name: "Community & Events", href: "/community", blurb: "Gatherings, suppers, support circles and workshops." },
  { key: "housing", name: "Housing Initiative", href: "/programs/housing", blurb: "An exploratory long-term affordable housing initiative." },
  { key: "cuba", name: "Cuba Humanitarian Aid", href: "/programs/cuba", blurb: "Compliance-first in-kind humanitarian goods program." },
] as const;

/** Fathers Fund campaign categories (purpose-specific, replaces generic ones). */
export const FUND_CATEGORIES = [
  "Children & Sports",
  "Family Emergency",
  "Food & Essentials",
  "Medical Support",
  "Housing Stability",
  "Education",
  "Transportation",
  "Reintegration",
  "Father & Children Activities",
  "Community Project",
  "Housing Project",
  "Other Approved Need",
] as const;

/** Support-case categories. DPJ = Direction de la protection de la jeunesse (Québec). */
export const SUPPORT_CATEGORIES = [
  { key: "dpj", label: "DPJ / family system navigation" },
  { key: "food", label: "Food & household emergency" },
  { key: "children", label: "Children's needs" },
  { key: "medical", label: "Medical support" },
  { key: "housing", label: "Housing" },
  { key: "employment", label: "Employment & reintegration" },
  { key: "transportation", label: "Transportation" },
  { key: "sports", label: "Sports registration & equipment" },
  { key: "education", label: "Education & school" },
  { key: "legal", label: "Legal-resource referral" },
  { key: "community", label: "Community & parenting support" },
  { key: "other", label: "Other" },
] as const;

export const SUPPORT_STATUSES = ["intake", "open", "in_progress", "waiting", "referred", "closed"] as const;
export const SUPPORT_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

export const EVENT_TYPES = [
  "Father & Kids Park Day",
  "Community Supper",
  "Father Support Circle",
  "Sports Day",
  "Weekend Family Activity",
  "Employment Workshop",
  "Cooking Night",
  "Mentorship Meeting",
  "Housing Information Session",
] as const;

export const HOUSING_STATUSES = [
  "concept", "feasibility", "land_review", "partner_outreach",
  "government_discussion", "financing", "planning", "approved",
  "construction", "operational",
] as const;

export const HOUSING_DISCLAIMER =
  "REVERS CANADA is exploring a long-term housing initiative designed to create stable, affordable homes for fathers rebuilding their lives and maintaining meaningful relationships with their children. No site, unit count, financing program or government approval is confirmed at this stage.";

export const GOODS_CATEGORIES = [
  { key: "clothing", label: "Clothing", restricted: false },
  { key: "children_items", label: "Children's clothing & items", restricted: false },
  { key: "shoes", label: "Shoes", restricted: false },
  { key: "hygiene", label: "Hygiene products", restricted: false },
  { key: "food_support", label: "Approved food-support items", restricted: true },
  { key: "school_supplies", label: "School materials", restricted: false },
  { key: "medical_supplies", label: "Approved medical / health supplies", restricted: true },
  { key: "mobility_aids", label: "Mobility aids", restricted: true },
  { key: "household", label: "Household essentials", restricted: false },
] as const;

export const COMPLIANCE_STATUSES = [
  "pending", "approved", "needs_information", "permit_required", "rejected", "shipped",
] as const;

export const CUBA_COMPLIANCE_NOTE =
  "Accepting a donation is not an approval to ship. Every international shipment passes an aid compliance review covering export controls, sanctions screening, carrier, partner and recipient checks. Medical and health-related goods require an additional restricted review.";
