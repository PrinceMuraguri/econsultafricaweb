import { ArrowDown, ArrowRight } from "lucide-react";
import CoursePageShell from "@/components/courses/CoursePageShell";
import NumberedList from "@/components/courses/NumberedList";
import { getCourse, meAudiences, meThemes, programmeLogic } from "@/data/courses";

const course = getCourse("monitoring-and-evaluation");

const MonitoringEvaluation = () => (
  <CoursePageShell
    course={course}
    seoTitle="Monitoring & Evaluation — Theory of Change | Econsult Africa"
    seoDescription="Practical learning in Theory of Change, programme design, monitoring, evaluation and evidence-based decision-making. Course currently in development."
    kicker="Monitoring & Evaluation:"
    headline="Design Better Programmes. Build Evidence. Improve Results."
    lead="Practical learning in Theory of Change, programme design, monitoring, evaluation and evidence-based decision-making."
    closingTitle="Coming soon."
    closingText="Monitoring & Evaluation is currently in development. Tell us you are interested and we will let you know when it opens."
  >
    <section className="section-padding bg-foreground">
      <div className="container-page">
        <p className="mb-6 font-mono text-xs uppercase tracking-widest text-gold">The idea at the centre</p>
        <p className="max-w-4xl font-display text-2xl font-bold leading-snug text-background md:text-4xl">
          A Theory of Change is not just a diagram. It is a testable explanation of how a programme expects to create change.
        </p>
      </div>
    </section>

    <section className="section-padding">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Programme logic</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">From problem to impact.</h2>
          <p className="leading-relaxed text-muted-foreground">
            Each connection in this pathway represents an assumption, and each assumption can be examined using evidence.
          </p>
        </div>
        <ol className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center" aria-label="Programme logic pathway">
          {programmeLogic.map((step, i) => (
            <li key={step} className="flex flex-col items-center gap-2 lg:flex-1 lg:flex-row">
              <span className={`w-full rounded-lg border px-4 py-4 text-center font-display text-sm font-semibold lg:flex-1 ${
                i === programmeLogic.length - 1
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border bg-card text-foreground"
              }`}>
                {step}
              </span>
              {i < programmeLogic.length - 1 && (
                <>
                  <ArrowDown className="h-4 w-4 shrink-0 text-primary lg:hidden" aria-hidden="true" />
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-primary lg:block" aria-hidden="true" />
                </>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="section-padding bg-muted/50">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Learning themes</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Seven themes, from programme logic to adaptation.</h2>
          <p className="leading-relaxed text-muted-foreground">
            The course direction follows the questions every programme has to answer: what are we trying to change,
            how do we expect it to happen, and how will we know?
          </p>
        </div>
        <NumberedList items={meThemes} label="Theme" />
      </div>
    </section>

    <section className="section-padding">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Why it matters</p>
            <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Evidence turns good intentions into better decisions.</h2>
            <p className="leading-relaxed text-muted-foreground">
              Any organisation that invests in an intervention needs to know what works, why and under what
              conditions. A clear Theory of Change, sound monitoring and well-chosen evaluation help teams design
              stronger programmes, diagnose implementation challenges early and improve results over time.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Who this knowledge serves</h3>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {meAudiences.map((audience) => (
                <li key={audience} className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 text-sm font-medium text-foreground">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {audience}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  </CoursePageShell>
);

export default MonitoringEvaluation;
