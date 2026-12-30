import { z } from "zod";
import { DELETION_MARKER } from "./account-data";

export const TOPICS = [
  "help",
  "general",
  "events",
  "housing",
  "ventures",
  "partners",
  "humanitarian",
  "mentorship",
  "privacy",
] as const;
export const CONTACT_NOTICE = "contact-2026-12-29";
export const contactInput = z.strictObject({
  topic: z.enum(TOPICS),
  language: z.enum(["fr", "en", "es"]),
  consent: z.literal(true),
  notice: z.literal(CONTACT_NOTICE),
  email: z.string().trim().email().max(255),
  message: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((v) => !v.startsWith(DELETION_MARKER) && !v.includes("\0")),
  website: z.literal(""),
});

export function contactRecord(data: z.infer<typeof contactInput>, requesterId: string | null) {
  return {
    topic: data.topic,
    name: "", // Legacy NOT NULL column. Never ask for a name or copy the email here.
    email: data.email,
    message: data.message,
    consent_version: data.notice,
    consent_language: data.language,
    requester_id: requesterId,
  };
}
