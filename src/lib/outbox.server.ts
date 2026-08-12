// TAKATAK outbox writer (server-only).
// RULE: only relationship/status/event METADATA leaves REVERS.
// Confidential father-support case content, DPJ information, children's medical
// records, legal documents, counsellor notes and verification uploads MUST NEVER
// be placed in an outbox payload.
import { supabaseAdmin } from "./supabase-admin.server";

export const TAKATAK_EVENTS = [
  // REVERS FATHERS (father-anchored; metadata only)
  "revers.father.enrolled",
  "revers.father.program_enrolled",
  "revers.father.support_case.opened",
  "revers.father.support_case.closed",
  "revers.father.referral.completed",
  "revers.father.appointment.scheduled",
  "revers.father.event.registered",
  "revers.father.event.attended",
  "revers.father.campaign.created",
  "revers.father.donation.completed",
  "revers.father.housing.interest_registered",
  "revers.father.employment.started",
  "revers.father.mentorship.matched",
  "revers.volunteer.joined",
  // REVERS HUMANITARIAN — Cuba Aid (separate program namespace)
  "revers.humanitarian.goods_donation.received",
  "revers.humanitarian.goods_donation.accepted",
  "revers.humanitarian.shipment.completed",
] as const;


export type TakatakEvent = (typeof TAKATAK_EVENTS)[number];

/** Keys that are never allowed to leave the REVERS vertical. */
const FORBIDDEN_KEYS = [
  "note", "notes", "summary", "goals", "needs", "document", "documents",
  "storage_path", "dpj", "medical", "legal", "evidence", "children_names",
  "internal_notes", "case_notes", "diagnosis", "allegation",
  "child", "children", "custody", "family_situation", "needs_summary",
  "first_name", "school", "age_range",

];

function scrub(payload: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(payload)) {
    if (FORBIDDEN_KEYS.some((f) => k.toLowerCase().includes(f))) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = scrub(v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export async function emitTakatakEvent(
  eventType: TakatakEvent,
  subjectUserId: string | null,
  payload: Record<string, unknown>,
  idempotencyKey: string,
): Promise<void> {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from("takatak_outbox").insert({
      event_type: eventType,
      idempotency_key: idempotencyKey,
      subject_user_id: subjectUserId,
      payload: scrub({ ...payload, program: "REVERS CANADA", emitted_at: new Date().toISOString() }),
      status: "pending",
    });
  } catch {
    // Outbox failures must never break the REVERS flow — TAKATAK may be down.
  }
}
