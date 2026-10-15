import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin, supabaseAdminConfigured } from "./supabase-admin.server";
import { getAuthedUser, requireAdmin } from "./auth.server";
import { isScopedVerificationPath, isValidVerificationMime, isValidVerificationFileSize, normalizeVerificationMime } from "./verification-policy";

const SubmitInput = z.object({
  type: z.enum(["identity", "beneficiary", "nonprofit", "business", "payout"]),
  campaign_id: z.string().uuid().optional(),
  legal_name: z.string().trim().min(1).max(200),
  date_of_birth: z.string().optional(),
  address_line1: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  province: z.string().trim().max(40).optional().default(""),
  postal_code: z.string().trim().max(20).optional().default(""),
  country: z.string().trim().max(40).optional().default("CA"),
  notes: z.string().trim().max(2000).optional().default(""),
});

export const submitVerification = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => SubmitInput.parse(d))
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user) return { ok: false as const, error: "Unauthorized" };
    if (!supabaseAdminConfigured || !supabaseAdmin) return { ok: false as const, error: "Server not configured" };
    // Never attach an identity or beneficiary claim to someone else's fundraiser.
    if (data.campaign_id) {
      const { data: campaign, error: ownershipError } = await supabaseAdmin.from("campaigns")
        .select("id").eq("id", data.campaign_id).eq("organizer_id", user.id).maybeSingle();
      if (ownershipError || !campaign) return { ok: false as const, error: "Campaign not found or not owned by you" };
    }
    const { data: row, error } = await supabaseAdmin.from("verification_requests").insert({
      user_id: user.id,
      campaign_id: data.campaign_id ?? null,
      type: data.type,
      status: "pending",
      legal_name: data.legal_name,
      date_of_birth: data.date_of_birth || null,
      address_line1: data.address_line1,
      city: data.city,
      province: data.province,
      postal_code: data.postal_code,
      country: data.country,
      notes: data.notes,
    }).select().single();
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const, id: row.id };
  });

export const listMyVerifications = createServerFn({ method: "POST" }).handler(async () => {
  const user = await getAuthedUser();
  if (!user || !supabaseAdmin) return { rows: [] as any[] };
  const { data } = await supabaseAdmin.from("verification_requests")
    .select("*").eq("user_id", user.id).order("created_at", { ascending: false });
  return { rows: data ?? [] };
});

export const listAllVerifications = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ status: z.string().max(40).optional().default("pending") }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[] };
    let q = supabaseAdmin.from("verification_requests").select("*")
      .order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status);
    const { data: rows } = await q;
    return { rows: rows ?? [] };
  });

export const updateVerification = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pending", "approved", "rejected", "needs_more_info"]),
      admin_notes: z.string().max(2000).optional().default(""),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Not configured" };
    const { data: current, error: lookupError } = await supabaseAdmin
      .from("verification_requests")
      .select("id,user_id,type,status").eq("id", data.id).maybeSingle();
    if (lookupError || !current) return { ok: false as const, error: "Verification request not found" };

    if (data.status === "approved") {
      // Evidence must have been explicitly reviewed by the trust team.
      const { data: evidence, error: evidenceError } = await supabaseAdmin
        .from("verification_documents")
        .select("document_type").eq("verification_request_id", data.id)
        .eq("status", "approved");
      if (evidenceError || !evidence?.length) {
        return { ok: false as const, error: "Review and approve supporting documents before approving verification" };
      }
      if (current.type === "identity" &&
          !evidence.some((d) => d.document_type === "id_front" || d.document_type === "id_back")) {
        return { ok: false as const, error: "An approved government ID image is required for identity verification" };
      }
    }

    const { data: updated, error } = await supabaseAdmin.from("verification_requests").update({
      status: data.status, admin_notes: data.admin_notes,
      reviewed_by: guard.user.id, updated_at: new Date().toISOString(),
    }).eq("id", data.id).eq("status", current.status).select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Verification changed concurrently" };

    if (current.type === "identity") {
      // Identity evidence cannot prove control of an email address; do NOT set
      // email_verified here. Recompute identity state when approval is revoked.
      const { count, error: approvedError } = await supabaseAdmin.from("verification_requests")
        .select("id", { count: "exact", head: true })
        .eq("user_id", current.user_id).eq("type", "identity").eq("status", "approved");
      if (approvedError) {
        console.error("[kyc] Unable to recompute identity approval", approvedError.message);
        return { ok: false as const, error: "Verification saved, but profile status needs reconciliation" };
      }
      const { error: profileError } = await supabaseAdmin.from("profiles")
        .update({ verified: (count ?? 0) > 0 }).eq("id", current.user_id);
      if (profileError) {
        console.error("[kyc] Unable to update identity approval", profileError.message);
        return { ok: false as const, error: "Verification saved, but profile status needs reconciliation" };
      }
    }

    if (current.status !== data.status) {
      const { recordFraudEventInternal, notifyUser } = await import("./fraud.server");
      if (data.status === "approved") {
        // Apply risk adjustment only for a genuine transition into approved.
        const { data: p } = await supabaseAdmin.from("profiles")
          .select("fraud_score").eq("id", current.user_id).maybeSingle();
        const next = Math.max(0, Number(p?.fraud_score || 0) - 15);
        await supabaseAdmin.from("profiles").update({ fraud_score: next }).eq("id", current.user_id);
        await notifyUser(current.user_id, "verification.update", "Verification approved",
          `Your ${current.type} verification was approved.`, "/dashboard/verification");
      } else if (data.status === "rejected") {
        await recordFraudEventInternal({
          user_id: current.user_id, event_type: "verification.rejected", score: 30,
          metadata: { type: current.type, notes: data.admin_notes },
        });
        await notifyUser(current.user_id, "verification.update", "Verification rejected",
          `Your ${current.type} verification was rejected. ${data.admin_notes || ""}`, "/dashboard/verification");
      }
    }
    const { error: auditError } = await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id, action: "verification.update",
      target_type: "verification_request", target_id: data.id,
      metadata: { previous_status: current.status, status: data.status },
    });
    if (auditError) console.error("[kyc] Verification audit unavailable", auditError.message);
    return { ok: true as const };
  });

// Record a verification document AFTER the file was uploaded by the browser
// client to the private 'verification-documents' bucket. The path must be
// scoped to the authenticated user's id.
export const recordVerificationDocument = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({
      verification_request_id: z.string().uuid(),
      file_path: z.string().min(1).max(500),
      file_name: z.string().min(1).max(255),
      file_size: z.number().int().min(1).max(10 * 1024 * 1024),
      mime_type: z.string().min(1).max(120),
      document_type: z.string().max(80).optional().default(""),
      captcha_token: z.string().max(2048).optional().default(""),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { ok: false as const, error: "Unauthorized" };
    const { verifyCaptchaToken } = await import("./captcha.server");
    const cap = await verifyCaptchaToken(data.captcha_token, null);
    if (!cap.ok) return { ok: false as const, error: "Captcha verification failed." };
    const { data: v, error: lookupError } = await supabaseAdmin.from("verification_requests")
      .select("id,user_id,status").eq("id", data.verification_request_id).maybeSingle();
    if (lookupError || !v || v.user_id !== user.id) return { ok: false as const, error: "Forbidden" };
    if (!["pending", "needs_more_info"].includes(v.status)) {
      return { ok: false as const, error: "This verification request is no longer accepting documents" };
    }
    if (!isScopedVerificationPath(data.file_path, user.id, data.verification_request_id)) {
      return { ok: false as const, error: "Invalid document path for this verification request" };
    }
    if (!isValidVerificationFileSize(data.file_size) || !isValidVerificationMime(data.mime_type)) {
      return { ok: false as const, error: "Invalid document type or size" };
    }
    // Prevent fabricated "uploaded" evidence: check the actual PRIVATE bucket
    // for the exact scoped object rather than trusting client-supplied metadata.
    const { data: objectInfo, error: storageError } = await supabaseAdmin.storage
      .from("verification-documents").info(data.file_path);
    if (storageError || !objectInfo || Number(objectInfo.size) !== data.file_size) {
      return { ok: false as const, error: "Uploaded document not found or size mismatch" };
    }
    const actualMime = normalizeVerificationMime(objectInfo.contentType ?? "");
    if (!isValidVerificationMime(actualMime) || actualMime !== normalizeVerificationMime(data.mime_type)) {
      return { ok: false as const, error: "Uploaded document type does not match" };
    }
    const { error } = await supabaseAdmin.from("verification_documents").insert({
      verification_request_id: data.verification_request_id,
      file_path: data.file_path,
      file_name: data.file_name,
      file_size: data.file_size,
      mime_type: data.mime_type,
      document_type: data.document_type || null,
      status: "pending",
    });
    if (error) return { ok: false as const, error: error.message };
    return { ok: true as const };
  });

export const listMyVerificationDocuments = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ verification_request_id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const user = await getAuthedUser();
    if (!user || !supabaseAdmin) return { rows: [] as any[] };
    const { data: v } = await supabaseAdmin.from("verification_requests")
      .select("id,user_id").eq("id", data.verification_request_id).maybeSingle();
    if (!v || v.user_id !== user.id) return { rows: [] as any[] };
    const { data: rows } = await supabaseAdmin.from("verification_documents")
      .select("id,file_name,file_size,mime_type,document_type,status,created_at")
      .eq("verification_request_id", data.verification_request_id)
      .order("created_at", { ascending: false });
    return { rows: rows ?? [] };
  });

// Public-safe verification status for a campaign. Returns only approval state,
// never document URLs.
export const getCampaignVerificationStatus = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z.object({ campaign_id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data }) => {
    const empty = {
      organizer_identity: null as null | "approved" | "pending" | "rejected",
      beneficiary: null as null | "approved" | "pending" | "rejected",
      nonprofit: null as null | "approved" | "pending" | "rejected",
      business: null as null | "approved" | "pending" | "rejected",
    };
    if (!supabaseAdmin) return { status: empty };
    const { data: c } = await supabaseAdmin.from("campaigns")
      .select("organizer_id,status").eq("id", data.campaign_id).maybeSingle();
    // Public RPC must not reveal an unpublished campaign's private KYC status.
    if (!c?.organizer_id || !["active", "completed"].includes(c.status)) return { status: empty };

    const pick = (rows: { status: string }[] | null) => {
      if (!rows || rows.length === 0) return null;
      if (rows.some((r) => r.status === "approved")) return "approved" as const;
      if (rows.some((r) => r.status === "pending" || r.status === "needs_more_info")) return "pending" as const;
      if (rows.some((r) => r.status === "rejected")) return "rejected" as const;
      return null;
    };

    const [identity, beneficiary, nonprofit, business] = await Promise.all([
      supabaseAdmin.from("verification_requests").select("status")
        .eq("user_id", c.organizer_id).eq("type", "identity"),
      supabaseAdmin.from("verification_requests").select("status")
        .eq("campaign_id", data.campaign_id).eq("type", "beneficiary"),
      supabaseAdmin.from("verification_requests").select("status")
        .eq("campaign_id", data.campaign_id).eq("type", "nonprofit"),
      supabaseAdmin.from("verification_requests").select("status")
        .eq("campaign_id", data.campaign_id).eq("type", "business"),
    ]);
    return {
      status: {
        organizer_identity: pick(identity.data),
        beneficiary: pick(beneficiary.data),
        nonprofit: pick(nonprofit.data),
        business: pick(business.data),
      },
    };
  });

// Admin-only KYC document workflow. Never return storage paths or permanent URLs
// from a public endpoint. Short-lived previews are generated after admin auth.
export const listAdminVerificationDocuments = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ request_id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { rows: [] as any[], error: guard.error };
    if (!supabaseAdmin) return { rows: [] as any[], error: "Database unavailable" };
    const { data: docs, error } = await supabaseAdmin.from("verification_documents")
      .select("id,document_type,file_name,file_size,mime_type,status,created_at")
      .eq("verification_request_id", data.request_id)
      .order("created_at", { ascending: false }).limit(100);
    if (error) return { rows: [] as any[], error: "Unable to load verification documents" };
    return { rows: docs ?? [] };
  });

export const previewAdminVerificationDocument = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Database unavailable" };
    const { data: doc, error } = await supabaseAdmin.from("verification_documents")
      .select("id,file_path,verification_request_id")
      .eq("id", data.id).maybeSingle();
    if (error || !doc?.file_path) return { ok: false as const, error: "Document not found" };
    const { data: request } = await supabaseAdmin.from("verification_requests")
      .select("id,user_id").eq("id", doc.verification_request_id).maybeSingle();
    if (!request || !isScopedVerificationPath(doc.file_path, request.user_id, request.id)) {
      return { ok: false as const, error: "Invalid private document scope" };
    }
    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from("verification-documents").createSignedUrl(doc.file_path, 60);
    if (signError || !signed?.signedUrl) {
      return { ok: false as const, error: "Unable to open verification document" };
    }
    return { ok: true as const, url: signed.signedUrl };
  });

export const reviewVerificationDocument = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    status: z.enum(["approved","rejected"]),
  }).strict().parse(d))
  .handler(async ({ data }) => {
    const guard = await requireAdmin();
    if (!guard.ok) return { ok: false as const, error: guard.error };
    if (!supabaseAdmin) return { ok: false as const, error: "Database unavailable" };
    const { data: doc, error: lookupError } = await supabaseAdmin.from("verification_documents")
      .select("id,verification_request_id,file_path,file_size,mime_type")
      .eq("id", data.id).maybeSingle();
    if (lookupError || !doc) return { ok: false as const, error: "Document not found" };
    const { data: request } = await supabaseAdmin.from("verification_requests")
      .select("id,user_id,status").eq("id", doc.verification_request_id).maybeSingle();
    if (!request || !["pending","needs_more_info"].includes(request.status)) {
      return { ok: false as const, error: "Verification request cannot be reviewed in its current state" };
    }
    if (!doc.file_path || !isScopedVerificationPath(doc.file_path, request.user_id, request.id)) {
      return { ok: false as const, error: "Document is not scoped to its verification request" };
    }
    const { data: storedFile, error: storageError } = await supabaseAdmin.storage
      .from("verification-documents").info(doc.file_path);
    if (storageError || !storedFile || Number(storedFile.size) !== doc.file_size ||
        !isValidVerificationMime(doc.mime_type ?? "") ||
        normalizeVerificationMime(storedFile.contentType ?? "") !== normalizeVerificationMime(doc.mime_type ?? "")) {
      return { ok: false as const, error: "Document evidence is missing or does not match its metadata" };
    }
    const { data: updated, error } = await supabaseAdmin.from("verification_documents")
      .update({ status: data.status }).eq("id", data.id).select("id").maybeSingle();
    if (error || !updated) return { ok: false as const, error: "Unable to review document" };
    const { error: auditError } = await supabaseAdmin.from("admin_audit_logs").insert({
      admin_user_id: guard.user.id,
      action: "verification.document.review",
      target_type: "verification_document",
      target_id: data.id,
      metadata: { status: data.status, verification_request_id: doc.verification_request_id },
    });
    if (auditError) console.error("[kyc] Failed to write document review audit event", auditError.message);
    return { ok: true as const };
  });
