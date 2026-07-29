import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { SiteShell } from "@/polls/components/site-shell";
import { PageHero } from "@/polls/components/page-hero";
import SEO from "@/components/SEO";
import { pPath } from "@/polls/lib/paths";
import { listThemes, listCountries } from "@/polls/lib/insights.functions";
import { listPollsCatalogue } from "@/polls/lib/explore.functions";
import { ThemeIcon } from "@/polls/components/theme-icon";

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") ?? undefined;
  const country = searchParams.get("country") ?? undefined;
  const kind = searchParams.get("kind") ?? undefined;
  const q = searchParams.get("q") ?? undefined;

  const { data: themes } = useQuery({ queryKey: ["themes"], queryFn: () => listThemes() });
  const { data: countries } = useQuery({ queryKey: ["countries"], queryFn: () => listCountries() });
  const { data: polls } = useQuery({
    queryKey: ["explore", "polls", { category, country, kind, q }],
    queryFn: () => listPollsCatalogue({ category, country, kind, q }),
  });
  const [qDraft, setQDraft] = useState(q ?? "");

  function update(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === undefined) next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next);
  }

  if (!themes || !countries || !polls) {
    return (
      <SiteShell>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center text-muted-foreground">Loading…</div>
      </SiteShell>
    );
  }

  const grouped = !category && !country && !kind && !q;

  return (
    <SiteShell>
      <SEO
        title="Explore — Forecast Arena"
        description="Browse every poll, survey and prediction shaping Africa — by theme, country, and kind."
        path="/polls/explore"
      />
      <PageHero
        eyebrow="Explore"
        title="Every question we're asking."
        subtitle="Browse the polls, surveys, and predictions shaping Africa — by theme and country."
      />

      <section className="mx-auto max-w-6xl px-4 py-10">
        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: qDraft.trim() || undefined });
          }}
          className="flex gap-2"
        >
          <input
            value={qDraft}
            onChange={(e) => setQDraft(e.target.value)}
            placeholder="Search polls, surveys, predictions…"
            className="flex-1 rounded-full border border-foreground/15 bg-white px-4 py-2 text-sm focus:border-arena-coral focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-arena-coral px-5 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:bg-arena-coral/90"
          >
            Search
          </button>
        </form>

        {/* Kind filter */}
        <div className="mt-6 flex flex-wrap gap-2">
          <Chip active={!kind} onClick={() => update({ kind: undefined })} label="All kinds" />
          <Chip active={kind === "survey"} onClick={() => update({ kind: "survey" })} label="Surveys" />
          <Chip
            active={kind === "prediction"}
            onClick={() => update({ kind: "prediction" })}
            label="Predictions"
          />
          <Chip
            active={kind === "tracker"}
            onClick={() => update({ kind: "tracker" })}
            label="Trackers"
          />
        </div>

        {/* Country filter */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip
            active={!country}
            onClick={() => update({ country: undefined })}
            label="All countries"
          />
          {countries.map((c: any) => (
            <Chip
              key={c.code}
              active={country === c.code}
              onClick={() => update({ country: c.code })}
              label={`${c.flag_emoji ?? ""} ${c.name}${c.is_live ? "" : " ·  soon"}`}
            />
          ))}
        </div>

        {/* Theme filter */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Chip
            active={!category}
            onClick={() => update({ category: undefined })}
            label="All themes"
          />
          {themes.map((t: any) => (
            <Chip
              key={t.id}
              active={category === t.slug}
              onClick={() => update({ category: t.slug })}
              label={`${t.name}`}
            />
          ))}
        </div>

        {/* Results */}
        {polls.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-foreground/10 bg-white/60 p-10 text-center">
            <p className="font-display text-lg">No polls match those filters.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try clearing a filter.</p>
          </div>
        ) : grouped ? (
          <GroupedByTheme polls={polls} themes={themes} countries={countries} />
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {polls.map((p: any) => (
              <PollCard key={p.id} poll={p} countries={countries} />
            ))}
          </div>
        )}
      </section>
    </SiteShell>
  );
}

function GroupedByTheme({
  polls,
  themes,
  countries,
}: {
  polls: any[];
  themes: any[];
  countries: any[];
}) {
  const byTheme = new Map<string, any[]>();
  polls.forEach((p) => {
    const k = p.category?.slug ?? "other";
    if (!byTheme.has(k)) byTheme.set(k, []);
    byTheme.get(k)!.push(p);
  });
  return (
    <div className="mt-10 space-y-12">
      {themes
        .filter((t) => byTheme.has(t.slug))
        .map((t) => (
          <div key={t.id}>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold">
                {t.icon ? <span className="mr-2"><ThemeIcon name={t.icon} /></span> : null}
                {t.name}
              </h2>
              <span className="text-xs uppercase tracking-widest text-muted-foreground">
                {byTheme.get(t.slug)!.length} polls
              </span>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {byTheme.get(t.slug)!.map((p) => (
                <PollCard key={p.id} poll={p} countries={countries} />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

function PollCard({ poll, countries }: { poll: any; countries: any[] }) {
  const country = countries.find((c) => c.code === poll.country_code);
  const status = pollStatus(poll);
  const reward = Number(poll.completion_reward_kes ?? poll.reward_kes ?? 0);
  return (
    <Link
      to={pPath(`/polls/${poll.slug}`)}
      className="group flex h-full flex-col rounded-2xl border border-foreground/10 bg-white/70 p-5 transition-colors hover:border-arena-coral/60"
    >
      <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
        <span className="rounded-full border border-foreground/15 px-2 py-0.5 text-muted-foreground">
          <ThemeIcon name=<ThemeIcon name={poll.category?.icon} /> /> {poll.category?.name ?? "Theme"}
        </span>
        <span className="text-muted-foreground">
          <span className="flag-emoji">{country?.flag_emoji}</span> {country?.name ?? poll.country_code}
        </span>
      </div>
      <h3 className="mt-3 font-display text-base font-semibold leading-snug group-hover:text-arena-coral">
        {poll.title}
      </h3>
      {poll.summary ? (
        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{poll.summary}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-widest">
        <span className={`rounded-full px-2 py-0.5 ${status.cls}`}>{status.label}</span>
        {reward > 0 ? (
          <span className="rounded-full bg-forecast-gold/10 px-2 py-0.5 text-forecast-gold">
            KES {reward.toLocaleString()}
          </span>
        ) : null}
        {poll.kind ? (
          <span className="text-muted-foreground">{poll.kind}</span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>{poll.respondent_count ?? 0} respondents</span>
        {poll.sponsor_name ? <span>w/ {poll.sponsor_name}</span> : null}
      </div>
    </Link>
  );
}

function pollStatus(p: any): { label: string; cls: string } {
  if (p.status === "closed")
    return { label: "Results in", cls: "bg-forecast-gold/10 text-forecast-gold" };
  if (p.closes_at) {
    const ms = new Date(p.closes_at).getTime() - Date.now();
    if (ms > 0 && ms < 1000 * 60 * 60 * 48)
      return { label: "Closing soon", cls: "bg-arena-coral/10 text-arena-coral" };
  }
  return { label: "Open", cls: "bg-live-cyan/10 text-live-cyan" };
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs uppercase tracking-widest transition-colors ${
        active
          ? "border-arena-coral bg-arena-coral/10 text-arena-coral"
          : "border-foreground/15 text-muted-foreground hover:border-foreground/40 hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}
