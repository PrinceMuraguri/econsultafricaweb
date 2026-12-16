import { motion } from "framer-motion";
import princeMuraguriImg from "@/assets/prince-muraguri.png";
import paoloImg from "@/assets/paolo-avitabile.jfif";
import pedroImg from "@/assets/pedro-zorzano.jfif";
import mosesImg from "@/assets/moses-macharia.jpeg";
import yuriAsset from "@/assets/yuri-zambarakji.png.asset.json";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import CourseIcon from "@/components/courses/CourseIcon";
import CourseStatusBadge from "@/components/courses/CourseStatusBadge";
import EcosystemDiagram from "@/components/about/EcosystemDiagram";
import { getCourse } from "@/data/courses";
import { cn } from "@/lib/utils";
import { ArrowRight, Compass, Cpu, GraduationCap, LineChart, UsersRound, Workflow } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.2, 0, 0, 1] as const } }),
};

const eyebrow = "font-mono text-xs text-gold uppercase tracking-widest mb-4";

const team = [
  {
    name: "Prince Muraguri", role: "Founder & CEO", initials: "PM",
    bio: "Founder and CEO of Econsult Africa.",
    featured: true,
  },
  {
    name: "Moses Macharia", role: "Senior Analyst", initials: "MM",
    bio: "Moses brings rigorous analytical capability to Econsult Africa's research output, specializing in fiscal policy, trade dynamics, and sector-level economic modelling across East African markets.",
    featured: false,
    img: mosesImg,
  },
  {
    name: "Yuri Zambarakji", role: "Digital Marketing Specialist", initials: "YZ",
    bio: "Product builder with over ten years of experience in product development, from scaling software startups, including MeetFox (acquired by Brevo), to product strategy in technology consulting. Brings expertise in AI prototyping, agentic workflows and LLM evaluation.",
    featured: false,
    img: yuriAsset.url,
  },
];

const verbs = [
  { verb: "Research", text: "economies, markets and sectors." },
  { verb: "Interpret", text: "what the evidence means for a decision." },
  { verb: "Advise", text: "organisations working through a specific question." },
  { verb: "Build", text: "products and tools that put knowledge to work." },
  { verb: "Teach", text: "courses that turn knowledge into skill." },
];

const gaps = [
  { from: "Information", to: "Understanding", text: "A report can be accurate and still leave you unsure what it means for you." },
  { from: "Research", to: "Practical application", text: "Good findings too often stop on the last page of the paper." },
  { from: "Knowledge", to: "Capability", text: "Knowing about something is not the same as being able to do it." },
  { from: "Technology", to: "Meaningful adoption", text: "New tools arrive faster than most teams can work out where they fit." },
  { from: "Complex problems", to: "Accessible solutions", text: "Serious help has usually been priced and packaged for large institutions." },
];

const stages = [
  { title: "Discover", text: "Find the research, products and expertise relevant to your question." },
  { title: "Understand", text: "Make sense of it through analysis and interpretation, not more raw data." },
  { title: "Apply", text: "Use insight, tools, advice and learning on the problem in front of you." },
  { title: "Build", text: "Develop the solutions, skills and products that go on creating value." },
];

const pillars = [
  {
    icon: LineChart,
    title: "Economic Intelligence & Research",
    text: "We study economies, markets and sectors, then write up what we find for people who have a decision to make. The aim is not more research. It is research you can act on.",
    helps: [
      "You need to understand a country or sector before committing money or time.",
      "The headline figures don't match what you see on the ground.",
    ],
    includes: ["Country economic outlooks", "Sector and audience briefs", "Macroeconomic analysis and forecasting", "Market, policy and development research", "Data analytics and visualisation"],
    link: { label: "Browse reports and briefs", to: "/intelligence-marketplace" },
  },
  {
    icon: Compass,
    title: "Advisory & Consulting",
    text: "When a published report is not enough, we work on your question directly, pairing analytical rigour with a practical view of what can actually be done.",
    helps: [
      "You have a market, strategy or programme question specific to your organisation.",
      "You want to use AI at work but aren't sure where it fits.",
    ],
    includes: ["Economic advisory", "Strategy and market intelligence", "Research and evaluation", "Data analytics consulting", "AI advisory: readiness assessments, adoption strategy and workflow redesign"],
    link: { label: "Talk to us about a project", to: "/contact" },
  },
  {
    icon: Cpu,
    title: "Technology & Digital Products",
    text: "Some knowledge is better delivered as a tool than as a document. We design and build platforms and applications around specific problems, starting from how the problem really works.",
    helps: [
      "A recurring question needs a product, not another report.",
      "You need software shaped around your context rather than adapted from someone else's.",
    ],
    includes: ["Forecast Arena", "AI-powered tools and applications", "Data-driven platforms", "Digital learning products", "Custom software and technology solutions"],
    link: { label: "See Forecast Arena", to: "/forecast-arena" },
  },
  {
    icon: GraduationCap,
    title: "Learning & Capability Development",
    text: "Knowledge should end up as something you can do. We build courses and learning platforms that take people from first principles to confident use.",
    helps: [
      "You want to learn a subject properly, at your own pace.",
      "Your team needs to build a new capability, not just hear about one.",
    ],
    includes: ["Gĩkũyũ Online Classes", "AI for Work", "Economics Made Fun", "Monitoring & Evaluation", "Organisational training and capability development"],
    link: { label: "View our courses", to: "/courses" },
  },
];

const gikuyu = getCourse("gikuyu-online-classes");
const aiForWork = getCourse("ai-for-work");

const audiences = [
  { who: "Individuals", text: "Courses, free reports and tools for people who want to understand more and do more with it." },
  { who: "Entrepreneurs and founders", text: "Market context and practical tools for the problems that come with building a business." },
  { who: "Businesses", text: "Market intelligence, strategy support and technology built around how you operate." },
  { who: "Investors and decision-makers", text: "Country and sector analysis for weighing an opportunity before you commit to it." },
  { who: "Development organisations and institutions", text: "Research, evaluation and analytical support for programmes and policy." },
  { who: "Professionals and teams", text: "Structured learning for people and organisations building new skills." },
];

const principles = [
  { title: "Intelligence should be useful, not merely interesting.", text: "We judge our work by what someone can do with it afterwards." },
  { title: "Knowledge should lead to practical capability.", text: "Understanding a subject is the start. Being able to use it is the goal." },
  { title: "Technology should solve real problems.", text: "We begin with the problem and choose the tool second." },
  { title: "Research should inform decisions.", text: "Analysis earns its keep when it reaches the person deciding, in a form they can use." },
  { title: "Good ideas should become things people can use.", text: "So we build platforms, courses and tools, not only recommendations." },
  { title: "African problems and opportunities deserve rigorous, context-aware work.", text: "Borrowed assumptions rarely survive contact with local conditions." },
];

const StatusPill = ({ label, live }: { label: string; live?: boolean }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider",
      live ? "border-success/30 bg-success/10 text-success" : "border-border bg-muted text-muted-foreground",
    )}
  >
    <span className={cn("h-1.5 w-1.5 rounded-full", live ? "bg-success" : "bg-primary/60")} />
    {label}
  </span>
);

const productCard = "group flex h-full flex-col rounded-lg border border-border bg-background p-6 md:p-8 card-shadow transition-colors hover:border-primary/40";
const productKind = "font-mono text-[11px] uppercase tracking-widest text-muted-foreground";
const productLink = "mt-6 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-primary";
const markTile = "flex h-14 w-14 shrink-0 items-center justify-center rounded-[22%]";

const About = () => {
  return (
    <Layout>
      <SEO
        title="About Econsult Africa — An Intelligence Marketplace"
        description="Econsult Africa brings together economic intelligence, research, advisory, technology and learning to help people and organisations turn knowledge into action."
        path="/about"
      />

      {/* 1. Hero */}
      <section className="section-padding overflow-hidden">
        <div className="container-page">
          <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={0} className={eyebrow}>About Econsult Africa</motion.p>
              <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}
                className="mb-6 text-4xl font-bold leading-[1.08] text-foreground text-balance md:text-5xl lg:text-6xl">
                An intelligence marketplace for a world <span className="text-primary">full of information.</span>
              </motion.h1>
              <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2}
                className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                Econsult Africa brings together economic intelligence, research, advisory expertise, technology and
                learning to help people and organisations make better decisions and turn knowledge into action.
              </motion.p>
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="flex flex-col gap-4 sm:flex-row">
                <Button variant="hero" size="lg" className="hover-sink" asChild>
                  <Link to="/intelligence-marketplace">Explore the Marketplace <ArrowRight className="ml-1" /></Link>
                </Button>
                <Button variant="hero-outline" size="lg" className="hover-sink" asChild>
                  <Link to="/contact">Work With Us</Link>
                </Button>
              </motion.div>
            </div>

            <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="lg:col-span-5">
              <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">What we do, in five verbs</p>
              <ul className="border-t border-foreground/80">
                {verbs.map((item) => (
                  <li key={item.verb} className="flex items-baseline gap-4 border-b border-border py-3.5">
                    <span className="w-28 shrink-0 font-display text-xl font-bold text-foreground">{item.verb}</span>
                    <span className="text-sm leading-relaxed text-muted-foreground">{item.text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. The problem */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="lg:col-span-6">
              <p className={eyebrow}>Why we exist</p>
              <h2 className="mb-6 text-3xl font-bold leading-tight text-foreground text-balance md:text-4xl">
                The world has no shortage of information. It has a shortage of useful intelligence.
              </h2>
              <p className="mb-4 leading-relaxed text-muted-foreground">
                People and organisations are surrounded by data, reports, tools and opinion. Finding the right piece,
                reading it correctly and knowing what to do next is still hard.
              </p>
              <p className="font-medium leading-relaxed text-foreground">
                That difficulty shows up as a handful of familiar gaps. Econsult Africa exists to close them.
              </p>
            </motion.div>

            <motion.ul initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
              className="border-t border-foreground/80 lg:col-span-6">
              {gaps.map((gap) => (
                <li key={gap.from} className="border-b border-border py-5">
                  <p className="mb-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-display text-lg font-semibold text-foreground">
                    <span className="text-muted-foreground">{gap.from}</span>
                    <ArrowRight className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span className="sr-only">to</span>
                    <span>{gap.to}</span>
                  </p>
                  <p className="text-sm leading-relaxed text-muted-foreground">{gap.text}</p>
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </section>

      {/* 3. Our approach */}
      <section className="section-padding">
        <div className="container-page">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0} className="lg:col-span-6">
              <p className={eyebrow}>Our approach</p>
              <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">Intelligence, connected.</h2>
              <p className="mb-4 leading-relaxed text-muted-foreground">
                Sometimes closing the gap means publishing an economic outlook. Sometimes it means helping an
                organisation understand its market, redesigning a workflow around AI, building a digital product or
                teaching a course.
              </p>
              <p className="mb-8 leading-relaxed text-muted-foreground">
                Different problems need different forms of intelligence. The marketplace is the idea that you should
                be able to find them in one place, and move between them as your question changes.
              </p>
              <ol className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {stages.map((stage, i) => (
                  <li key={stage.title} className="border-t border-border pt-4">
                    <p className="mb-1 flex items-baseline gap-3">
                      <span className="font-mono text-sm font-bold text-gold">{`0${i + 1}`}</span>
                      <span className="font-display text-lg font-semibold text-foreground">{stage.title}</span>
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{stage.text}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-muted-foreground">
                These are not steps to take in order. Most people arrive at whichever one matches their problem.
              </p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1} className="lg:col-span-6">
              <EcosystemDiagram className="mx-auto w-full max-w-[520px]" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. What you can access */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className={eyebrow}>What you can access</p>
            <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Four kinds of work, one purpose.</h2>
            <p className="leading-relaxed text-muted-foreground">
              Each of these stands on its own. Together they cover the distance from a question to something you can use.
            </p>
          </div>

          <div className="border-t border-foreground/80">
            {pillars.map((pillar, i) => (
              <motion.article key={pillar.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
                className="grid grid-cols-1 gap-x-12 gap-y-6 border-b border-border py-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <div className="mb-4 flex items-center gap-4">
                    <span className="font-mono text-sm font-bold text-gold">{`0${i + 1}`}</span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <pillar.icon className="h-5 w-5 text-primary" />
                    </span>
                  </div>
                  <h3 className="mb-3 font-display text-2xl font-bold text-foreground">{pillar.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{pillar.text}</p>
                  <Link to={pillar.link.to} className="group mt-5 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-primary hover:text-accent">
                    {pillar.link.label}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
                <div className="lg:col-span-4">
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Useful when</p>
                  <ul className="space-y-3">
                    {pillar.helps.map((help) => (
                      <li key={help} className="border-l-2 border-accent/60 pl-4 text-sm leading-relaxed text-foreground">{help}</li>
                    ))}
                  </ul>
                </div>
                <div className="lg:col-span-3">
                  <p className="mb-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Includes</p>
                  <ul className="space-y-2">
                    {pillar.includes.map((item) => (
                      <li key={item} className="text-sm leading-relaxed text-muted-foreground">{item}</li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Products */}
      <section id="products" className="section-padding scroll-mt-24">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className={eyebrow}>Inside the marketplace</p>
            <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">What that looks like in practice.</h2>
            <p className="leading-relaxed text-muted-foreground">
              Five things carrying the Econsult name today. They are different kinds of thing, at different stages, and
              we have labelled them that way.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-6">
            {/* Economic Intelligence */}
            <Link to="/intelligence-marketplace" className={cn(productCard, "lg:col-span-3")}>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className={productKind}>Reports and briefs</p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-foreground">Economic Intelligence</h3>
                  <div className="mt-3"><StatusPill label="Available" live /></div>
                </div>
                <img src="/reports/covers/Kenya_2026_Economic_Outlook-01.jpg" alt="Cover of the Kenya 2026 Economic Outlook report"
                  loading="lazy" className="w-24 shrink-0 rounded-sm border border-border shadow-md sm:w-28" />
              </div>
              <p className="mt-5 flex-1 leading-relaxed text-muted-foreground">
                Country outlooks, sector briefs and audience notes written for people with a decision to make. The
                Kenya 2026 series is published, with further countries to follow.
              </p>
              <span className={productLink}>Browse the reports <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>

            {/* Forecast Arena */}
            <Link to="/forecast-arena" className={cn(productCard, "lg:col-span-3")}>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className={productKind}>Collective intelligence platform</p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-foreground">Forecast Arena</h3>
                  <div className="mt-3"><StatusPill label="Live" live /></div>
                </div>
                <span className={cn(markTile, "bg-primary")}><UsersRound className="h-7 w-7 text-primary-foreground" /></span>
              </div>
              <p className="mt-5 flex-1 leading-relaxed text-muted-foreground">
                People record what they expect to happen on economic questions. Taken together, those expectations
                become a signal worth reading alongside the official forecasts.
              </p>
              <span className={productLink}>Open Forecast Arena <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>

            {/* Gĩkũyũ Online Classes */}
            <Link to={gikuyu.path} className={cn(productCard, "lg:col-span-2")}>
              <CourseIcon slug={gikuyu.slug} className="h-14 w-14" />
              <p className={cn(productKind, "mt-5")}>Language learning platform</p>
              <h3 className="mt-2 font-display text-xl font-bold text-foreground">{gikuyu.name}</h3>
              <div className="mt-3"><CourseStatusBadge status={gikuyu.status} /></div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                Structured lessons, exercises and games that make learning Gĩkũyũ, and the culture it carries, more accessible.
              </p>
              <span className={productLink}>About the platform <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>

            {/* AI for Work */}
            <Link to={aiForWork.path} className={cn(productCard, "lg:col-span-2")}>
              <CourseIcon slug={aiForWork.slug} className="h-14 w-14" />
              <p className={cn(productKind, "mt-5")}>Course</p>
              <h3 className="mt-2 font-display text-xl font-bold text-foreground">{aiForWork.name}</h3>
              <div className="mt-3"><CourseStatusBadge status={aiForWork.status} /></div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                Practical AI literacy for working people: using AI well in everyday tasks while keeping professional judgment.
              </p>
              <span className={productLink}>See the course outline <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>

            {/* AI Advisory */}
            <Link to="/contact" className={cn(productCard, "lg:col-span-2")}>
              <span className={cn(markTile, "bg-accent/15")}><Workflow className="h-7 w-7 text-accent" /></span>
              <p className={cn(productKind, "mt-5")}>Advisory service</p>
              <h3 className="mt-2 font-display text-xl font-bold text-foreground">AI Advisory</h3>
              <div className="mt-3"><StatusPill label="By engagement" /></div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                Working with organisations to find where AI is genuinely useful, plan its adoption and redesign the workflows around it.
              </p>
              <span className={productLink}>Start a conversation <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Who we serve */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <p className={eyebrow}>Who we serve</p>
              <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Different people, different questions.</h2>
              <p className="leading-relaxed text-muted-foreground">
                A student, a founder and a programme director rarely need the same thing. They can still start in the same place.
              </p>
            </div>
            <dl className="grid grid-cols-1 gap-x-12 border-t border-foreground/80 sm:grid-cols-2 lg:col-span-8">
              {audiences.map((audience) => (
                <div key={audience.who} className="border-b border-border py-5">
                  <dt className="mb-1.5 font-display text-lg font-semibold text-foreground">{audience.who}</dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{audience.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 7. Our philosophy */}
      <section className="section-padding">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className={eyebrow}>Our philosophy</p>
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">Six things we hold ourselves to.</h2>
          </div>
          <ol className="grid grid-cols-1 gap-x-12 md:grid-cols-2 lg:grid-cols-3">
            {principles.map((principle, i) => (
              <motion.li key={principle.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i % 3}
                className="border-t border-border py-7">
                <span className="font-mono text-3xl font-bold text-primary/25">{`0${i + 1}`}</span>
                <h3 className="mb-2 mt-3 font-display text-lg font-semibold leading-snug text-foreground">{principle.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{principle.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* 8. People */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
            className="font-mono text-xs text-gold uppercase tracking-widest mb-4">Team</motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
            className="text-3xl md:text-4xl font-bold text-foreground mb-4">The People Behind Econsult Africa</motion.h2>
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}
            className="mb-12 max-w-2xl leading-relaxed text-muted-foreground">
            Econsult Africa is a multidisciplinary team. Between us we work across economics, research, product
            development, technology and education, which is why the work takes more than one form.
          </motion.p>

          {/* Founder Feature */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={2}
            className="bg-background rounded-lg border border-border p-8 md:p-12 card-shadow mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
              <div className="flex flex-col items-center md:items-start">
                <img src={princeMuraguriImg} alt="Prince Muraguri" className="w-28 h-28 rounded-full object-cover mb-4" />
              </div>
              <div className="md:col-span-3">
                <p className="font-mono text-xs text-gold uppercase tracking-widest mb-2">Founder & CEO</p>
                <h3 className="font-display font-bold text-2xl text-foreground mb-4">Prince Muraguri</h3>
                <div className="text-muted-foreground leading-relaxed space-y-5">
                  <p className="text-foreground font-medium">
                    Prince Muraguri is the Founder and CEO of Econsult Africa, an Intelligence Marketplace developing digital educational products, AI-powered learning platforms and practical technology solutions.
                  </p>
                  <p>
                    His professional journey began in economics, with experience spanning economic research, policy analysis, impact evaluation and development programmes. Over the years, he has worked with organisations including the International Monetary Fund (IMF), the Center for Effective Global Action (CEGA) at UC Berkeley, J-PAL Africa, TaRL Africa, the Pharo Foundation and the Navarra Center for International Development.
                  </p>
                  <p>
                    His work has included contributing to large-scale education research in Zambia, supporting economic research across East Africa, developing organisation-wide monitoring systems across four countries, and translating complex economic and research findings into practical insights for policymakers, institutions and businesses. He has also contributed to research on Kenya's economy, financial markets and development, and currently lectures in Development and Behavioural Economics at Strathmore University.
                  </p>
                  <p>
                    More recently, Prince has returned to a childhood passion: software development. The rapid advancement of artificial intelligence has opened up new possibilities, allowing him to combine his background in economics and education with the ability to design, build and scale digital products. Through Econsult Africa, he is personally building a growing portfolio of learning platforms and technology-driven products: Gĩkũyũ Online Classes, which is already available, with AI for Work, Economics Made Fun and Monitoring & Evaluation in development. His work also includes AI advisory, exploring how organisations can use artificial intelligence to improve the way they work.
                  </p>
                  <blockquote className="border-l-2 border-gold pl-5 py-1 text-foreground">
                    <p className="font-display font-semibold text-lg leading-snug mb-2">
                      At the heart of this journey is a simple combination: a teacher's instinct to make knowledge accessible and a technologist's curiosity to build new ways of delivering it.
                    </p>
                    <p className="text-muted-foreground">
                      Whether explaining economics, teaching a language or developing an AI-powered learning experience, Prince is interested in turning complex ideas into practical, engaging experiences that people can use.
                    </p>
                  </blockquote>
                  <p>
                    Prince holds a Master's degree in Economics and Finance from the University of Navarra in Spain, a MicroMasters in Data, Economics, and Design of Policy from MIT, and a Bachelor's degree in Financial Economics from Strathmore University.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {team.filter(m => !m.featured).map((member, i) => (
              <motion.div
                key={member.name}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 3}
                className="bg-background rounded-lg border border-border p-8 card-shadow"
              >
                {member.img ? (
                  <img src={member.img} alt={member.name} className="w-20 h-20 rounded-full object-cover mb-6" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                    <span className="font-display font-bold text-2xl text-primary">{member.initials}</span>
                  </div>
                )}
                <h3 className="font-display font-bold text-lg text-foreground mb-1">{member.name}</h3>
                <p className="text-sm text-accent font-medium mb-4">{member.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Advisory Board */}
      <section className="section-padding">
        <div className="container-page">
          <motion.p initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}
            className="font-mono text-xs text-gold uppercase tracking-widest mb-4">Advisory Board</motion.p>
          <motion.h2 initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={1}
            className="text-3xl md:text-4xl font-bold text-foreground mb-12">Strategic Advisors</motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                name: "Paolo Avitabile",
                role: "Advisory Board Member",
                img: paoloImg,
                bio: "Paolo Avitabile is a Senior Business Controller at Nestlé Italy with deep expertise in corporate finance, business controlling, and strategic operations. He has held roles spanning financial controlling, logistics, and the Health Science and Infant Nutrition division. His work at Nestlé included corporate sales strategy, circular economy initiatives, and cross-functional project delivery across European markets. Paolo holds a degree from the Universidad de Navarra, and a postgraduate master's degree in business. He brings to Econsult Africa's Advisory Board a practitioner's lens on multinational corporate strategy, financial analysis, and the operational dynamics of global consumer markets.",
              },
              {
                name: "Pedro Luis Zorzano Lázaro",
                role: "Advisory Board Member",
                img: pedroImg,
                bio: "Pedro Luis Zorzano Lázaro is a consultant at Nfq Advisory, Solutions & Outsourcing, a Madrid-based firm specializing in financial services consulting across banking, insurance, capital markets, and risk management. He holds a degree in Telecommunications Engineering and a Master's in Economics and Finance from the Universidad de Navarra. Pedro brings a distinctive cross-disciplinary profile that bridges technology, finance, and macroeconomic analysis — particularly valuable as the firm deepens its work at the intersection of global macro trends, trade architecture, and African economic strategy.",
              },
            ].map((advisor, i) => (
              <motion.div
                key={advisor.name}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={fadeUp} custom={i + 2}
                className="bg-background rounded-lg border border-border p-8 card-shadow"
              >
                <img src={advisor.img} alt={advisor.name} className="w-20 h-20 rounded-full object-cover mb-6" />
                <h3 className="font-display font-bold text-lg text-foreground mb-1">{advisor.name}</h3>
                <p className="text-sm text-accent font-medium mb-4">{advisor.role}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{advisor.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Closing */}
      <section className="section-padding bg-primary">
        <div className="container-page text-center">
          <h2 className="mx-auto mb-6 max-w-3xl text-3xl font-bold text-primary-foreground text-balance md:text-4xl lg:text-5xl">
            Whatever you're trying to understand, decide, build or learn, start with intelligence.
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-lg text-primary-foreground/75">
            Read a report, try a product, take a course or bring us a question of your own.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row sm:flex-wrap">
            <Button variant="gold" size="lg" className="hover-sink" asChild>
              <Link to="/intelligence-marketplace">Explore the Intelligence Marketplace <ArrowRight className="ml-1" /></Link>
            </Button>
            <Button size="lg" className="hover-sink bg-primary-foreground font-display font-semibold text-primary hover:bg-primary-foreground/90" asChild>
              <a href="#products">Discover Our Products</a>
            </Button>
            <Button size="lg" className="hover-sink border border-primary-foreground/40 bg-transparent font-display font-semibold text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <Link to="/contact">Work With Econsult</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
