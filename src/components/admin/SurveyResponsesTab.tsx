import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SURVEYS = [
  { slug: "mwananchi-tax-sentiment-index", label: "Mwananchi Tax Sentiment Index Survey" },
  { slug: "hisani", label: "Hisani Developer Cohort Questionnaire" },
];

export default function SurveyResponsesTab() {
  const [loading, setLoading] = useState<string | null>(null);
  const [slug, setSlug] = useState(SURVEYS[0].slug);

  const download = async (format: "long" | "summary", includePii: boolean) => {
    const key = `${format}-${includePii}`;
    setLoading(key);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) throw new Error("You must be signed in as an admin.");

      const res = await fetch(
        `https://iysutjnviccsgygpiqfe.supabase.co/functions/v1/pa-survey-export`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ survey_slug: slug, format, include_pii: includePii }),
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Export failed (${res.status})`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}_${format}${includePii ? "_full" : ""}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("CSV downloaded");
    } catch (e: any) {
      toast.error(e.message ?? "Export failed");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Survey Responses</h2>
        <p className="text-sm text-muted-foreground">
          Download raw survey responses as CSV. Respondents cannot download their own data.
        </p>
      </div>

      <div className="bg-card border border-border rounded-lg p-4 space-y-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Survey</label>
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full max-w-md bg-background border border-border rounded-md px-3 py-2 text-sm"
          >
            {SURVEYS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button onClick={() => download("long", false)} disabled={loading !== null}>
            {loading === "long-false" ? "Preparing…" : "⬇️ Download de-identified CSV"}
          </Button>
          <Button
            variant="outline"
            onClick={() => download("long", true)}
            disabled={loading !== null}
          >
            {loading === "long-true" ? "Preparing…" : "⬇️ Download full record CSV"}
          </Button>
          <Button
            variant="secondary"
            onClick={() => download("summary", false)}
            disabled={loading !== null}
          >
            {loading === "summary-false" ? "Preparing…" : "⬇️ Download summary CSV"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          The de-identified file omits name, phone and email. The full record includes them —
          handle it in line with your data protection obligations.
        </p>
      </div>
    </div>
  );
}
