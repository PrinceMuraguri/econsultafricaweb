import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Search, Coins, LineChart as LineChartIcon, TrendingUp } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { usePolls } from "@/hooks/use-polls";
import { articles } from "@/data/articles";

const THEMES = [
  { slug: "Inflation", icon: "📈", name: "Inflation & Prices" },
  { slug: "Monetary Policy", icon: "🏦", name: "Monetary Policy" },
  { slug: "Fiscal", icon: "🏛️", name: "Fiscal & Debt" },
  { slug: "Markets", icon: "💹", name: "Markets" },
  { slug: "Energy", icon: "⛽", name: "Energy & Fuel" },
  { slug: "Politics", icon: "🗳️", name: "Politics" },
];

const COUNTRIES = [
  { code: "KE", flag: "🇰🇪", name: "Kenya", live: true },
  { code: "NG", flag: "🇳🇬", name: "Nigeria", live: true },
  { code: "ZA", flag: "🇿🇦", name: "South Africa", live: true },
  { code: "UG", flag: "🇺🇬", name: "Uganda", live: false },
  { code: "TZ", flag: "🇹🇿", name: "Tanzania", live: false },
  { code: "RW", flag: "🇷🇼", name: "Rwanda", live: false },
];

function closesIn(iso?: string | null) {
  if (!iso) return "Open";
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "Closed";
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  return `${days}d ${hours}h`;
}

function yesProbability(poll: any) {
  const options = poll.poll_options ?? [];
  const total = options.reduce((s: number, o: any) => s + Number(o.total_votes_count ?? 0), 0);
  const yes = options.find((o: any) => /yes/i.test(o.label)) ?? options[0];
  if (!total || !yes) return 50;
  return Math.round((Number(yes.total_votes_count ?? 0) / total) * 100);
}

const SectionHeader = ({
  eyebrow,
  title,
  tag,
  link,
}: {
  eyebrow?: string;
  title: string;
  tag?: string;
  link?: [string, string];
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div>
      {eyebrow && (
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
      )}
      <h2 className="mt-1 font-display text-2xl font-bold md:text-3xl">{title}</h2>
      {tag && <p className="mt-0.5 text-xs uppercase tracking-widest text-muted-foreground">{tag}</p>}
    </div>
    {link && (
      <Link to={link[1]} className="text-xs uppercase tracking-widest text-accent hover:underline">
        {link[0]} →
      </Link>
    )}
  </div>
);

const EarnCard = ({
  icon,
  title,
  body,
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  cta: [string, string];
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.5 }}
    className="rounded-2xl border border-border bg-card p-7"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">{icon}</div>
    <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
    <p className="mt-2 text-muted-foreground">{body}</p>
    <Button asChild variant="link" className="mt-3 px-0">
      <Link to={cta[1]}>
        {cta[0]} <ArrowRight className="ml-1 h-4 w-4" />
      </Link>
    </Button>
  </motion.div>
);

const Polls = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: polls = [] } = usePolls("active");

  const tickerItems = useMemo(() => polls.slice(0, 8), [polls]);
  const featuredArticle = articles[0];
  const latestArticles = articles.slice(1, 7);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    navigate(`/forecast-arena?q=${encodeURIComponent(term)}`);
  };

  return (
    <Layout>
      <SEO
        title="Polls & Predictions — Econsult Africa"
        description="Share what you think and forecast what's next. Browse Africa's live polls, indexes and prediction markets on inflation, policy, markets and politics."
        path="/polls"
      />

      {/* HERO */}
      <section className="relative overflow-hidden bg-foreground text-background">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, hsl(var(--primary)) 0, transparent 45%), radial-gradient(circle at 80% 60%, hsl(var(--accent)) 0, transparent 45%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:py-28">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-xs font-semibold uppercase tracking-[0.28em] text-accent"
          >
            Polls & Predictions
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="mt-6 max-w-5xl font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl"
          >
            Share what you think. Predict what's next.{" "}
            <span className="text-accent">See where Africa lands.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-6 max-w-2xl text-lg text-background/70 md:text-xl"
          >
            Answer short polls on the questions shaping the continent. Forecast the outcomes
            that move real markets — prices, policy, elections — and watch the crowd converge.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <Button asChild size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/forecast-arena">
                Add your voice <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-background/25 bg-background/5 text-background hover:bg-background/10 hover:text-background"
            >
              <Link to="/forecast-arena-pro">Explore live predictions</Link>
            </Button>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.28 }}
            onSubmit={submitSearch}
            className="mt-8 flex max-w-xl items-center gap-2 rounded-pill border border-background/15 bg-background/10 px-4 py-2 backdrop-blur"
          >
            <Search className="h-4 w-4 text-background/60" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search polls, insights, indicators…"
              className="min-w-0 flex-1 bg-transparent text-sm text-background placeholder:text-background/50 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-pill bg-background/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-background hover:bg-background/20"
            >
              Search
            </button>
          </motion.form>

          <p className="mt-6 text-xs text-background/60">Free to join · Your data, your choice</p>
        </div>

        {/* Ticker */}
        {tickerItems.length > 0 && (
          <div className="relative border-t border-background/10 bg-background/[0.04]">
            <div className="flex gap-6 overflow-x-auto px-4 py-3">
              {tickerItems.map((p: any) => (
                <Link
                  key={p.id}
                  to={`/forecast-arena/${p.slug}`}
                  className="flex shrink-0 items-center gap-3 text-xs text-background/70 hover:text-background"
                >
                  <TrendingUp className="h-3.5 w-3.5 text-accent" />
                  <span className="max-w-[280px] truncate">{p.title}</span>
                  <span className="font-mono text-accent">{yesProbability(p)}%</span>
                  <span className="text-background/40">{closesIn(p.close_at)}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* WHAT PEOPLE ARE SAYING NOW */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <SectionHeader eyebrow="Live now" title="What people are saying — right now." />
        <div className="mt-6 grid gap-5 lg:grid-cols-12">
          <Link
            to={`/insights/${featuredArticle.slug}`}
            className="group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-accent/60 lg:col-span-7"
          >
            <div
              className="h-56 bg-gradient-to-br from-primary/25 via-accent/20 to-primary/10"
              style={
                featuredArticle.heroImage
                  ? {
                      backgroundImage: `url(${featuredArticle.heroImage})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
            />
            <div className="p-6 md:p-7">
              <p className="text-[10px] uppercase tracking-widest text-accent">
                Featured · {featuredArticle.category}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold leading-tight group-hover:text-accent">
                {featuredArticle.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                {featuredArticle.subtitle}
              </p>
            </div>
          </Link>

          <div className="grid gap-3 lg:col-span-5">
            {polls.slice(0, 3).map((p: any) => (
              <Link
                key={p.id}
                to={`/forecast-arena/${p.slug}`}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    {p.category} · live poll
                  </p>
                  <p className="mt-1 line-clamp-2 font-display text-sm font-semibold group-hover:text-accent">
                    {p.title}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xl text-primary">{yesProbability(p)}%</p>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                    Crowd yes
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BROWSE BY THEME */}
      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <SectionHeader eyebrow="Browse" title="By theme." tag="Pick what moves you" />
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {THEMES.map((t) => (
              <Link
                key={t.slug}
                to="/insights"
                className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-accent/60"
              >
                <p className="text-2xl">{t.icon}</p>
                <p className="mt-2 font-display text-sm font-semibold group-hover:text-accent">
                  {t.name}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                  Articles · polls
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE IN THE ARENA */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="relative mx-auto max-w-7xl px-4 py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
                Forecast & follow
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
                Live in the Arena.
              </h2>
              <p className="mt-1 max-w-xl text-sm text-primary-foreground/70">
                Forecast the outcomes that move real markets — and see how your call stacks up
                against the crowd.
              </p>
            </div>
            <Link
              to="/forecast-arena"
              className="hidden text-xs uppercase tracking-widest text-accent hover:underline md:inline"
            >
              See all markets →
            </Link>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {polls.slice(0, 6).map((p: any) => (
              <Link
                key={p.id}
                to={`/forecast-arena/${p.slug}`}
                className="group rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 p-5 transition hover:border-accent/60 hover:bg-primary-foreground/10"
              >
                <p className="text-[10px] uppercase tracking-widest text-primary-foreground/55">
                  Live · {p.category}
                </p>
                <p className="mt-2 line-clamp-2 font-display text-base font-semibold group-hover:text-accent">
                  {p.title}
                </p>
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <p className="font-mono text-3xl text-accent">{yesProbability(p)}%</p>
                    <p className="text-[10px] uppercase tracking-widest text-primary-foreground/55">
                      Crowd says yes
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm">{closesIn(p.close_at)}</p>
                    <p className="text-[10px] uppercase tracking-widest text-primary-foreground/55">
                      Closes in
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* LATEST ARTICLES */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <SectionHeader
          eyebrow="Read"
          title="Latest stories."
          tag="From the questions you help answer"
          link={["All articles", "/insights"]}
        />
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {latestArticles.map((a) => (
            <Link
              key={a.id}
              to={`/insights/${a.slug}`}
              className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-accent/60"
            >
              <div className="flex items-center justify-between text-[10px] uppercase tracking-widest">
                <span className="rounded-pill border border-border px-2 py-0.5 text-muted-foreground">
                  {a.category}
                </span>
                <span className="text-muted-foreground">{a.readTime}</span>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold leading-snug group-hover:text-accent">
                {a.title}
              </h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{a.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* TWO WAYS TO TAKE PART */}
      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">Take part</p>
          <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
            Two ways to take part. One platform.
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <EarnCard
              icon={<Coins className="h-5 w-5 text-accent" />}
              title="Add your voice."
              body="Share your view on the things shaping Africa — money, brands, work, daily life. Every answer sharpens the collective signal."
              cta={["Browse polls", "/forecast-arena"]}
            />
            <EarnCard
              icon={<LineChartIcon className="h-5 w-5 text-primary" />}
              title="Commit capital."
              body="Call the next rate decision, the next election, the next price move. Back your forecast and see it settle against the outcome."
              cta={["See live markets", "/forecast-arena-pro"]}
            />
          </div>
        </div>
      </section>

      {/* ACROSS AFRICA */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <SectionHeader eyebrow="Geography" title="Across Africa." tag="Live in Kenya · expanding" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {COUNTRIES.map((c) =>
            c.live ? (
              <Link
                key={c.code}
                to="/forecast-arena"
                className="rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-accent/60"
              >
                <p className="text-2xl">{c.flag}</p>
                <p className="mt-2 font-display text-sm font-semibold">{c.name}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-foreground">
                  Live
                </p>
              </Link>
            ) : (
              <div
                key={c.code}
                className="rounded-2xl border border-dashed border-border bg-muted/40 p-4 text-left text-muted-foreground"
              >
                <p className="text-2xl">{c.flag}</p>
                <p className="mt-2 font-display text-sm font-semibold">{c.name}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-widest">Coming soon</p>
              </div>
            ),
          )}
        </div>
      </section>

      {/* FOR BRANDS */}
      <section className="bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 py-14 md:flex md:items-center md:justify-between md:gap-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              For institutions
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
              Go beyond advertising. Learn from your audience.
            </h2>
            <p className="mt-3 text-sm text-background/80">
              Sponsor a poll, see how Africa really thinks about your category, and turn the
              answers into decision-grade intelligence.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="mt-6 bg-accent text-accent-foreground hover:bg-accent/90 md:mt-0"
          >
            <Link to="/contact">
              Sponsor a poll <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center">
          <h2 className="font-display text-3xl font-bold md:text-5xl">
            Explore freely. <span className="text-accent">Sharpen the signal.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-primary-foreground/75">
            Read the analysis, follow the indicators, browse the polls — and when you're ready,
            add your voice to the forecast.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90">
              <Link to="/insights">Explore the insights</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-primary-foreground/30 bg-primary-foreground/5 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
            >
              <Link to="/forecast-arena">Join & forecast</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Polls;
