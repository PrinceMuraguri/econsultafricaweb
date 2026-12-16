// Public contact / course-interest form handler.
// Stores each submission in public.inquiries (shown in Admin → Inquiries) and emails the project's owner.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { notifyOwner } from "npm:@lovable.dev/email-js@^0.12.0";

const COURSES = ["Gĩkũyũ Online Classes", "Economics Made Fun", "AI for Work", "Monitoring & Evaluation"] as const;

const bodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  organization: z.string().trim().max(200).optional().default(""),
  subject: z.string().trim().min(1).max(300),
  message: z.string().trim().min(1).max(5000),
  course: z.enum(COURSES).optional(),
  // Hidden field a person leaves empty
  website: z.string().max(500).optional().default(""),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return json({ error: "Invalid input", fields: parsed.error.flatten().fieldErrors }, 400);

  const { name, email, organization, subject, message, course, website } = parsed.data;
  const id = crypto.randomUUID();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { error } = await admin.from("inquiries").insert({
    id,
    name,
    email,
    message,
    inquiry_type: course ? "course_interest" : "general",
    source: "contact_page",
    status: "new",
    metadata: { subject, organization: organization || null, course: course ?? null, flagged_as_bot: website ? true : undefined },
  });

  if (error) {
    console.error("contact-inquiry insert failed:", error.message);
    return json({ ok: false, error: "Could not save your message" }, 500);
  }

  // A bot filled the hidden field: stored, not emailed.
  if (website) return json({ ok: true });

  const result = await notifyOwner(
    {
      subject: course ? "New course interest from the Econsult Africa website" : "New contact message from the Econsult Africa website",
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        organization ? `Organisation: ${organization}` : null,
        course ? `Course: ${course}` : null,
        `Subject: ${subject}`,
        "",
        message,
      ].filter((line) => line !== null).join("\n"),
      replyTo: email,
    },
    { apiKey: Deno.env.get("LOVABLE_API_KEY"), idempotencyKey: `contact-inquiry-${id}` },
  );
  console.log("owner notification", JSON.stringify(result));

  return json({ ok: true });
});
