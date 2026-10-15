import { isCadCents } from "./payment-state";

type DraftForReview = {
  title: string | null;
  story: string | null;
  category: string | null;
  goal_amount: number | string | null;
  city: string | null;
  province: string | null;
  organizer_name: string | null;
  organizer_email: string | null;
};

const PROVINCES = new Set(["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"]);

/** Browser validation is never a substitute for checking the saved record server-side. */
export function validateDraftForReview(draft: DraftForReview): string | null {
  const title = (draft.title ?? "").trim();
  if (title.length < 10 || title.length > 200 || title === "Untitled draft") return "Title must contain at least 10 meaningful characters";
  if (!(draft.category ?? "").trim()) return "Please select a category";
  const goal = Number(draft.goal_amount);
  if (!Number.isFinite(goal) || goal < 100 || goal > 10_000_000 || !isCadCents(goal)) return "Goal must be 100 to 10,000,000 CAD in cents";
  if (!(draft.city ?? "").trim()) return "City is required";
  if (!PROVINCES.has(draft.province ?? "")) return "Choose a valid Canadian province or territory";
  if (!(draft.organizer_name ?? "").trim()) return "Organizer name is required";
  const email = (draft.organizer_email ?? "").trim();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "A valid organizer email is required";
  if ((draft.story ?? "").trim().length < 20) return "Please provide at least 20 characters describing your fundraiser";
  return null;
}

export const FUNDRAISER_CONSENT_VERSION = "revers-fundraiser-2026-10";

type ConsentEvidence = {
  organizer_id: string | null;
  legal_consents: unknown;
  legal_consented_at: string | null;
};

/** Approval requires the four assertions, their policy version and recorded organizer. */
export function hasRecordedFundraiserConsent(record: ConsentEvidence): boolean {
  if (!record.organizer_id || !record.legal_consented_at ||
      !Number.isFinite(Date.parse(record.legal_consented_at))) return false;
  if (!record.legal_consents || typeof record.legal_consents !== "object" ||
      Array.isArray(record.legal_consents)) return false;
  const evidence = record.legal_consents as Record<string, unknown>;
  return evidence.submitted_by === record.organizer_id
    && typeof evidence.version === "string" && evidence.version.trim().length > 0
    && evidence.consent_truthful === true && evidence.consent_permission === true
    && evidence.consent_verification === true && evidence.consent_terms === true;
}
