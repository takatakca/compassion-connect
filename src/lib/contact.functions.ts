import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const TOPICS = ["general", "events", "housing", "ventures", "partners", "humanitarian", "mentorship", "privacy"] as const;

const schema = z.object({
  topic: z.enum(TOPICS),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(5).max(4000),
  website: z.string().max(0).optional().default(""), // honeypot
});

export const submitContactRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("./supabase-admin.server");
    if (!supabaseAdmin) return { ok: false as const, reason: "not_configured" };
    const { error } = await supabaseAdmin.from("contact_requests").insert({
      topic: data.topic,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      message: data.message,
    });
    if (error) {
      console.error("contact insert failed", error.message);
      return { ok: false as const, reason: "error" };
    }
    return { ok: true as const };
  });
