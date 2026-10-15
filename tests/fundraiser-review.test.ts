import test from "node:test";
import assert from "node:assert/strict";
import { validateDraftForReview, hasRecordedFundraiserConsent } from "../src/lib/fundraiser-review";

const draft = {
  title: "Emergency housing assistance",
  story: "We need support for temporary housing and safe transportation.",
  category: "Community",
  goal_amount: 5000,
  city: "Montréal",
  province: "QC",
  organizer_name: "Example Organizer",
  organizer_email: "test@example.ca",
};

test("saved fundraiser fields are validated again by the server", () => {
  assert.equal(validateDraftForReview(draft), null);
  assert.match(validateDraftForReview({ ...draft, title: "Untitled draft" }) ?? "", /Title/);
  assert.match(validateDraftForReview({ ...draft, story: "" }) ?? "", /20 characters/);
  assert.match(validateDraftForReview({ ...draft, category: "" }) ?? "", /category/);
  assert.match(validateDraftForReview({ ...draft, organizer_email: "invalid" }) ?? "", /email/);
  assert.match(validateDraftForReview({ ...draft, province: "ZZ" }) ?? "", /province/);
});

test("financial target must be finite, cent-exact and within supported limit", () => {
  assert.equal(validateDraftForReview({ ...draft, goal_amount: 100 }), null);
  assert.match(validateDraftForReview({ ...draft, goal_amount: 99 }) ?? "", /Goal/);
  assert.match(validateDraftForReview({ ...draft, goal_amount: 100.005 }) ?? "", /Goal/);
  assert.match(validateDraftForReview({ ...draft, goal_amount: Infinity }) ?? "", /Goal/);
  assert.match(validateDraftForReview({ ...draft, goal_amount: -500 }) ?? "", /Goal/);
});

test("review approval requires signed four-part consent tied to the organizer", () => {
  const evidence = {
    organizer_id: "example-organizer",
    legal_consented_at: "2026-10-15T12:30:00.000Z",
    legal_consents: {
      consent_truthful: true,
      consent_permission: true,
      consent_verification: true,
      consent_terms: true,
      version: "revers-fundraiser-2026-10",
      submitted_by: "example-organizer",
    },
  };
  assert.equal(hasRecordedFundraiserConsent(evidence), true);
  assert.equal(hasRecordedFundraiserConsent({ ...evidence, legal_consented_at: null }), false);
  assert.equal(hasRecordedFundraiserConsent({ ...evidence, legal_consents: null }), false);
  assert.equal(hasRecordedFundraiserConsent({ ...evidence,
    legal_consents: { ...evidence.legal_consents, submitted_by: "other" } }), false);
  assert.equal(hasRecordedFundraiserConsent({ ...evidence,
    legal_consents: { ...evidence.legal_consents, consent_terms: false } }), false);
});
