import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAILS = ["princemuraguri@gmail.com"];

function csvCell(v: unknown) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.replace("Bearer ", "");
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser(token);
    if (userErr || !userData?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!ADMIN_EMAILS.includes(userData.user.email)) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const surveySlug = typeof body?.survey_slug === "string" && body.survey_slug.length < 200
      ? body.survey_slug
      : "mwananchi-tax-sentiment-index";
    const format = body?.format === "summary" ? "summary" : "long";
    const includePii = body?.include_pii === true;

    const admin = createClient(supabaseUrl, serviceKey);
    const { data, error } = await admin
      .from("pa_survey_submissions")
      .select("*")
      .eq("survey_slug", surveySlug)
      .order("submitted_at", { ascending: false })
      .limit(20000);

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rows: string[][] = [];
    if (format === "summary") {
      rows.push(["interview_id", "submitted_at", "elapsed", "rotating_module", "answered_items"]);
      for (const r of data ?? []) {
        const responses = (r.responses ?? []) as any[];
        rows.push([
          r.interview_id,
          r.submitted_at,
          r.elapsed ?? "",
          r.rotating_module ?? "",
          String(responses.filter((x) => x.answer !== null && x.answer !== undefined).length),
        ]);
      }
    } else {
      rows.push([
        "interview_id",
        "submitted_at",
        "elapsed",
        "rotating_module",
        "item_id",
        "section",
        "question",
        "answer",
      ]);
      for (const r of data ?? []) {
        const responses = (r.responses ?? []) as any[];
        for (const item of responses) {
          if (item?.pii && !includePii) continue;
          rows.push([
            r.interview_id,
            r.submitted_at,
            r.elapsed ?? "",
            r.rotating_module ?? "",
            item?.id ?? "",
            item?.section ?? "",
            item?.question ?? "",
            item?.display ?? "",
          ]);
        }
      }
    }

    const csv = "\ufeff" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n");
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:.]/g, "-");

    return new Response(csv, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${surveySlug}_${format}_${stamp}.csv"`,
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
