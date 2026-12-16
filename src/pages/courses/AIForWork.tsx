import CoursePageShell from "@/components/courses/CoursePageShell";
import NumberedList from "@/components/courses/NumberedList";
import { aiModules, getCourse } from "@/data/courses";

const course = getCourse("ai-for-work");

const practice = ["Practical exercises", "Workplace examples", "Reusable tools", "Workflow redesign"];

const AIForWork = () => (
  <CoursePageShell
    course={course}
    seoTitle="AI for Work — From AI Curiosity to AI Capability | Econsult"
    seoDescription="AI for Work is a seven-module programme helping professionals and organisations understand, adopt and apply AI to the work that matters. In development."
    kicker="AI for Work:"
    headline="From AI Curiosity to AI Capability"
    lead="Helping professionals and organisations understand, adopt and apply AI to the work that matters."
    closingTitle="Coming soon."
    closingText="AI for Work is currently in development. Tell us you are interested and we will let you know when it opens."
  >
    <section className="section-padding bg-muted/50">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">The programme</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Seven modules, one structured learning experience.</h2>
          <p className="leading-relaxed text-muted-foreground">
            The programme moves from understanding what AI is, to working with it day to day, to redesigning how work
            gets done, with responsible use running throughout.
          </p>
        </div>
        <NumberedList items={aiModules} label="Module" />
      </div>
    </section>

    <section className="section-padding">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5 lg:gap-16">
          <div className="lg:col-span-3">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Our philosophy</p>
            <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Practical, not performative.</h2>
            <blockquote className="border-l-2 border-accent pl-6 text-xl font-medium leading-relaxed text-foreground">
              We don't teach people to use AI for the sake of using AI. We help them recognise where AI can improve
              their work, how workflows can be redesigned, and where human judgment remains essential.
            </blockquote>
          </div>
          <div className="lg:col-span-2">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Built around real work</h3>
            <ul className="space-y-3">
              {practice.map((item) => (
                <li key={item} className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 text-sm font-medium text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  </CoursePageShell>
);

export default AIForWork;
