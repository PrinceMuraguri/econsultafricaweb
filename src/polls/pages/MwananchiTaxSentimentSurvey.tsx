import { useState } from "react";
import { SiteShell } from "@/polls/components/site-shell";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { pPath } from "@/polls/lib/paths";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

const SURVEY_URL = "/surveys/mwananchi-tax-sentiment-index.html";

export default function MwananchiTaxSentimentSurvey() {
  const [started, setStarted] = useState(false);

  if (started) {
    // The survey is a self-contained, full-viewport experience (fixed header,
    // centred card, fixed action bar). Rendering it inside the site chrome
    // pushes its footer controls off-screen, so we take over the viewport.
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <SEO
          title="Mwananchi Tax Sentiment Index Survey — Econsult Africa"
          description="Share how you experience taxation and public services in Kenya. A national study by Econsult Africa in partnership with The Kenyan Wall Street."
          path={pPath("/indexes/mwananchi-tax-sentiment-index")}
        />
        <iframe
          src={SURVEY_URL}
          title="Mwananchi Tax Sentiment Index Survey"
          className="h-full w-full border-0"
        />
        <button
          onClick={() => setStarted(false)}
          aria-label="Exit survey"
          className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur transition-colors hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" /> Exit
        </button>
      </div>
    );
  }

  return (
    <SiteShell>
      <SEO
        title="Mwananchi Tax Sentiment Index Survey — Econsult Africa"
        description="Share how you experience taxation and public services in Kenya. A national study by Econsult Africa in partnership with The Kenyan Wall Street."
        path={pPath("/indexes/mwananchi-tax-sentiment-index")}
      />

      <section className="mx-auto max-w-3xl px-4 py-12 md:py-16">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Index survey
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-4xl">
          Mwananchi Tax Sentiment Index Survey
        </h1>
        <p className="mt-4 text-muted-foreground">
          Every Kenyan has their own experience with taxes and public services. By
          sharing yours, you&apos;re helping build the Mwananchi Tax Sentiment
          Index—an independent national study exploring how people experience
          taxation and the services it helps fund.
        </p>
        <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
          <li>• Takes about 8–12 minutes to complete.</li>
          <li>• There are no right or wrong answers—we&apos;re interested in your honest views and experiences.</li>
          <li>• You may skip any question or stop the survey at any time.</li>
          <li>• Your responses are confidential, securely managed by Econsult Africa, and reported only in summary form.</li>
          <li>• Open to Kenyan residents aged 18 years and above.</li>
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => setStarted(true)}>
            Start the survey
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to={pPath("/indexes")}>Back to indexes</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
