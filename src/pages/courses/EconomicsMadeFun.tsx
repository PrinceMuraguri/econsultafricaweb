import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import CoursePageShell from "@/components/courses/CoursePageShell";
import { articles } from "@/data/articles";
import { economicsTopics, getCourse } from "@/data/courses";

const course = getCourse("economics-made-fun");

const featuredArticles = articles.filter((a) => a.contentType === "Articles").slice(0, 3);

const explore = [
  { label: "Insights & media", text: "Articles and analysis on the economic events shaping Africa.", href: "/insights" },
  { label: "Research Decode", text: "Plain-language summaries of academic economics research.", href: "/research-decode" },
  { label: "Forecast Arena", text: "See how collective expectations on economic outcomes are gathered.", href: "/forecast-arena" },
  { label: "Economic intelligence", text: "Econsult Africa's country outlooks and advisory work.", href: "/economic-intelligence" },
];

const EconomicsMadeFun = () => (
  <CoursePageShell
    course={course}
    seoTitle="Economics Made Fun — Understand the Forces Shaping Our World"
    seoDescription="Explore economics through real-world examples, markets, policy decisions and the ideas that shape everyday life. An Econsult Africa course in development."
    kicker="Economics Made Fun:"
    headline="Understand the forces shaping our world."
    lead="Explore economics through real-world examples, markets, policy decisions and the ideas that shape everyday life."
    closingTitle="Coming soon."
    closingText="Economics Made Fun is currently in development. Tell us you are interested and we will let you know when it opens."
  >
    <section className="section-padding bg-muted/50">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5 lg:gap-16">
          <div className="lg:col-span-2">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Why economics</p>
            <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Economics is not just theory.</h2>
            <p className="mb-4 leading-relaxed text-muted-foreground">
              It explains real-world decisions and economic events: why prices change, why governments tax and
              borrow, why currencies move and why some markets grow while others stall.
            </p>
            <p className="leading-relaxed text-muted-foreground">
              Econsult Africa has spent years explaining African economies for people making real decisions. This
              course takes that same approach and makes it accessible to everyone.
            </p>
          </div>
          <div className="lg:col-span-3">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Subject areas</h3>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {economicsTopics.map((topic) => (
                <li key={topic.title} className="rounded-lg border border-border bg-card p-6">
                  <h4 className="mb-2 font-display text-base font-semibold text-foreground">{topic.title}</h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">{topic.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section className="section-padding">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Economics in the real world</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Read how we explain it today.</h2>
          <p className="leading-relaxed text-muted-foreground">
            While the course is in development, our published analysis shows the kind of real-world economics it will draw on.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {featuredArticles.map((article) => (
            <Link key={article.slug} to={`/insights/${article.slug}`}
              className="group flex flex-col rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40">
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground transition-colors group-hover:text-primary">{article.title}</h3>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{article.subtitle}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Read the article <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {explore.map((item) => (
            <Link key={item.href} to={item.href}
              className="group rounded-lg border border-border p-5 transition-colors hover:border-primary/40">
              <h3 className="mb-1 flex items-center justify-between font-display text-base font-semibold text-foreground">
                {item.label}
                <ArrowRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  </CoursePageShell>
);

export default EconomicsMadeFun;
