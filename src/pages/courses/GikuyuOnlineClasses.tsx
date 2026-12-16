import CoursePageShell from "@/components/courses/CoursePageShell";
import { getCourse, gikuyuFeatures, gikuyuStages } from "@/data/courses";

const course = getCourse("gikuyu-online-classes");

const learners = [
  { title: "Beginners", text: "Start from the first sounds and build up, with no prior knowledge of the language needed." },
  { title: "Heritage learners", text: "Reconnect with a language you grew up around and give structure to what you already hear and understand." },
  { title: "Improvers", text: "Strengthen your grammar, vocabulary and confidence if you already speak some Gĩkũyũ." },
];

const GikuyuOnlineClasses = () => (
  <CoursePageShell
    course={course}
    seoTitle="Gĩkũyũ Online Classes — Learn Gĩkũyũ Online | Econsult Africa"
    seoDescription="Learn Gĩkũyũ, one strand at a time. A self-paced platform with a nine-stage learning journey, lessons, exercises, games, progress tracking and a handbook."
    headline="Learn Gĩkũyũ, one strand at a time."
    lead="Gĩkũyũ Online Classes is a structured, interactive platform for learning Gĩkũyũ (Kikuyu) at your own pace. It brings lessons, practice, games and learning resources together in one place, guided by Thonjo the weaverbird."
    platformCta="Start Learning Gĩkũyũ"
    closingTitle="Ready to begin?"
    closingText="Gĩkũyũ Online Classes is live. Head to the platform to start your first lesson."
  >
    <section className="section-padding bg-muted/50">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">The learning journey</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Nine stages, from first sounds to proverbs.</h2>
          <p className="leading-relaxed text-muted-foreground">
            The course is organised as a nine-stage journey. Each stage adds a new strand to what you already know,
            so the language is woven together step by step.
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {gikuyuStages.map((stage, i) => (
            <li key={stage} className="flex items-center gap-4 rounded-lg border border-border bg-card p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-sm font-semibold text-primary">
                {i + 1}
              </span>
              <span className="font-display font-semibold text-foreground">{stage}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="section-padding">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">What is on the platform</p>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">Everything you need to keep learning.</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gikuyuFeatures.map((feature) => (
            <div key={feature.title} className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="section-padding bg-muted/50">
      <div className="container-page">
        <div className="mb-10 max-w-2xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Who it is for</p>
          <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Everyone who wants to learn Gĩkũyũ is welcome.</h2>
          <p className="leading-relaxed text-muted-foreground">
            The platform welcomes beginners, heritage learners and people who want to improve their Gĩkũyũ.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {learners.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-card p-6">
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </CoursePageShell>
);

export default GikuyuOnlineClasses;
