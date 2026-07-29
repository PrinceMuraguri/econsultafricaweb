import { ThemeIcon } from "@/polls/components/theme-icon";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SiteShell } from "@/polls/components/site-shell";
import { PageHero } from "@/polls/components/page-hero";
import { PartnerBar } from "@/polls/components/partner-bar";
import SEO from "@/components/SEO";
import { pPath } from "@/polls/lib/paths";
import { listRankings } from "@/polls/lib/insights.functions";

export default function RankingsPage() {
  const { data: rankings = [] } = useQuery({ queryKey: ["rankings"], queryFn: () => listRankings() });
  return (
    <SiteShell>
      <SEO
        title="Rankings — Forecast Arena"
        description="Who's leading, who's losing — rankings built from Africa's voice."
        path={pPath("/rankings")}
      />
      <PageHero
        eyebrow="Rankings"
        title="Who's winning Africa's attention."
        subtitle="Brand, leader, and product rankings — measured continuously by our panel."
      />
      <section className="mx-auto max-w-6xl px-4 py-12">
        {rankings.length === 0 ? (
          <p className="text-center text-muted-foreground">No rankings yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rankings.map((r: any) => (
              <Link
                key={r.id}
                to={pPath(`/rankings/${r.slug}`)}
                className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/50 hover:shadow-md"
              >
                <div className="flex items-center gap-2 text-xs">
                  {r.category && (
                    <span
                      className="rounded-full px-2 py-0.5 font-medium"
                      style={{ background: `${r.category.color ?? "#888"}20`, color: r.category.color ?? "#888" }}
                    >
                      <ThemeIcon name={r.category.icon} /> {r.category.name}
                    </span>
                  )}
                  {r.is_sample && (
                    <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                      Sample
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold leading-tight">{r.title}</h3>
                {r.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{r.description}</p>
                )}
                <div className="mt-4 text-xs text-muted-foreground">
                  Sample size: <span className="font-medium text-foreground">{r.sample_size ?? "—"}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
      <PartnerBar />
    </SiteShell>
  );
}
