// REVERS CANADA — father-first program vocabulary.
// The FATHER is the anchor entity. Every program record traces back to a
// father profile. Cuba humanitarian aid is a SEPARATE REVERS program.

export const TAGLINE = "Supporting Fathers. Strengthening Families.";

/** REVERS FATHERS — the primary program and its pillars. */
export const FATHER_PILLARS = [
  { key: "support", name: "Support", href: "/get-help", blurb: "DPJ and family-system navigation, food, legal-resource referrals, work." },
  { key: "children", name: "Father & Children", href: "/father-and-children", blurb: "Sports, school, health and everyday needs for his children." },
  { key: "community", name: "Community", href: "/community", blurb: "Father groups, suppers, park days and activities." },
  { key: "fundraising", name: "Fundraising", href: "/browse", blurb: "Approved-need fundraising for a father and his family." },
  { key: "housing", name: "Housing", href: "/housing", blurb: "Stable housing for fathers rebuilding and staying present." },
  { key: "ventures", name: "Employment & Ventures", href: "/ventures", blurb: "Jobs, training, certifications and micro-business support." },
  { key: "mentorship", name: "Mentorship", href: "/community", blurb: "Fathers supporting fathers over the long term." },
] as const;

/** Top-level REVERS programs. Humanitarian is deliberately separate. */
export const PROGRAM_FAMILIES = [
  { key: "fathers", name: "REVERS Fathers", href: "/for-fathers", primary: true },
  { key: "humanitarian", name: "REVERS Humanitarian — Cuba Aid", href: "/humanitarian/cuba", primary: false },
] as const;

/** Fundraising begins with: "What does this father need help with?" */
export const FUND_CATEGORIES = [
  "Family emergency",
  "Food & essentials",
  "Children's sports",
  "Education",
  "Medical / family needs",
  "Housing stability",
  "Transportation",
  "Employment & rebuilding",
  "Legal-resource costs",
  "Father & child activities",
  "Community project",
  "Other approved support",
] as const;

/** Support-case categories. DPJ = Direction de la protection de la jeunesse (Québec). */
export const SUPPORT_CATEGORIES = [
  { key: "dpj", label: "DPJ / family system navigation" },
  { key: "food", label: "Food & household emergency" },
  { key: "children", label: "Children's needs" },
  { key: "medical", label: "Medical support" },
  { key: "housing", label: "Housing stability" },
  { key: "employment", label: "Employment & reintegration" },
  { key: "ventures", label: "Entrepreneurship & ventures" },
  { key: "transportation", label: "Transportation" },
  { key: "sports", label: "Sports registration & equipment" },
  { key: "education", label: "Education & school" },
  { key: "legal", label: "Legal-resource referral" },
  { key: "mentorship", label: "Mentorship" },
  { key: "community", label: "Community & parenting support" },
  { key: "other", label: "Other" },
] as const;

export const SUPPORT_STATUSES = ["intake", "open", "in_progress", "waiting", "referred", "closed"] as const;
export const SUPPORT_PRIORITIES = ["low", "normal", "high", "urgent"] as const;

/** Children are dependents of a father profile — never a public directory. */
export const CHILD_AGE_RANGES = ["0-2", "3-5", "6-9", "10-12", "13-15", "16-17", "18+"] as const;

export const EVENT_TYPES = [
  "Father & Kids Day",
  "Father's Supper",
  "Fathers Supporting Fathers",
  "Weekend activity with children",
  "Hockey / soccer outing",
  "Employment workshop for fathers",
  "DPJ-resource information session",
  "Housing workshop",
  "Financial literacy",
  "Mental-health resource referral session",
  "Mentorship meeting",
  "New-dad support",
  "Separated-father support",
] as const;

export const VENTURE_TRACKS = [
  "Employment placement",
  "Training",
  "Certification",
  "Entrepreneurship",
  "Micro-business support",
  "Job equipment",
  "CV & interview support",
  "Partner employer",
  "Social enterprise",
] as const;

export const HOUSING_STATUSES = [
  "concept", "feasibility", "land_review", "partner_outreach",
  "government_discussion", "financing", "planning", "approved",
  "construction", "operational",
] as const;

export const HOUSING_DISCLAIMER =
  "REVERS Housing is an exploratory initiative to create stable, affordable homes for fathers rebuilding their lives and maintaining meaningful relationships with their children. Site, unit count, financing and government participation are concept-stage and not confirmed.";

// ---------------------------------------------------------------------
// REVERS HUMANITARIAN — Cuba Aid (separate program, separate operations)
// ---------------------------------------------------------------------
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
