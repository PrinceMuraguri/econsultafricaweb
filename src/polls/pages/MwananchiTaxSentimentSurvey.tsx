import { useState } from "react";
import { SiteShell } from "@/polls/components/site-shell";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { pPath } from "@/polls/lib/paths";
import { Link } from "react-router-dom";

const SURVEY_URL = "/surveys/mwananchi-tax-sentiment-index.html";

export default function MwananchiTaxSentimentSurvey() {
  const [started, setStarted] = useState(false);

  return (
    <SiteShell>
      <SEO
        title="Mwananchi Tax Sentiment Index Survey — Econsult Africa"
        description="Share how you experience taxation and public services in Kenya. A national study by Econsult Africa in partnership with The Kenyan Wall Street."
        path={pPath("/indexes/mwananchi-tax-sentiment-index")}
      />

      {!started ? (
        <section className="mx-auto max-w-3xl px-4 py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Index survey
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight">
            Mwananchi Tax Sentiment Index Survey
          </h1>
          <p className="mt-4 text-muted-foreground">
            One of Kenya&apos;s largest independent studies on how citizens experience
            taxation and the public services it funds. Your answers feed directly into the
            Mwananchi Tax Sentiment Index.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
            <li>• Takes roughly 8–12 minutes.</li>
            <li>• You may skip any question and stop at any time.</li>
            <li>• Responses are held securely by Econsult Africa and reported in aggregate.</li>
            <li>• Open to respondents aged 18 and over.</li>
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
      ) : (
        <section className="mx-auto w-full max-w-6xl px-0 py-0 sm:px-4 sm:py-6">
          <iframe
            src={SURVEY_URL}
            title="Mwananchi Tax Sentiment Index Survey"
            className="h-[calc(100vh-4rem)] w-full rounded-none border-0 sm:rounded-2xl sm:border sm:border-border"
          />
        </section>
      )}
    </SiteShell>
  );
}
