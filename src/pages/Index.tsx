import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen, Cpu, GraduationCap, Wrench } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import CourseGrid from "@/components/courses/CourseGrid";
import CourseIcon from "@/components/courses/CourseIcon";
import CourseStatusBadge from "@/components/courses/CourseStatusBadge";
import { courses, GIKUYU_PLATFORM_URL } from "@/data/courses";

const approach = [
  { icon: GraduationCap, title: "Subject expertise", text: "Courses built on real knowledge of the subject, not surface-level summaries." },
  { icon: BookOpen, title: "Structured learning", text: "Clear pathways that take learners from first principles to confident use." },
  { icon: Cpu, title: "Technology", text: "Interactive content and gamification that keep self-paced learning engaging." },
  { icon: Wrench, title: "Practical application", text: "Knowledge designed to be used in everyday life and work." },
];

const heritage = [
  { label: "Economic intelligence", text: "Our research, country outlooks and advisory work on African economies.", href: "/economic-intelligence" },
  { label: "Insights & media", text: "Articles and analysis explaining the forces shaping African markets.", href: "/insights" },
  { label: "Forecast Arena", text: "Collective expectations on economic outcomes, gathered for research and insight.", href: "/forecast-arena" },
];

const Index = () => {
  return (
    <Layout>
      <SEO
        title="Econsult Africa — An Intelligence Marketplace"
        description="Econsult Africa develops digital courses and self-paced learning: Gĩkũyũ Online Classes, Economics Made Fun, AI for Work and Monitoring & Evaluation."
        path="/"
      />

      {/* Hero */}
      <section className="section-padding overflow-hidden">
        <div className="container-page">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-5 lg:gap-16">
            <div className="lg:col-span-3">
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}
                className="mb-6 font-mono text-xs uppercase tracking-widest text-gold">
                Intelligence Marketplace · Digital Learning
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] as const }}
                className="mb-6 text-4xl font-bold leading-[1.1] text-foreground md:text-5xl lg:text-6xl">
                Knowledge for a world of <span className="text-primary">changing opportunities.</span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }}
                className="mb-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
                Econsult Africa develops digital learning experiences that make specialised knowledge accessible,
                practical and engaging. From language and economics to artificial intelligence and programme
                evaluation, we turn complex subjects into knowledge people can use.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }}
                className="flex flex-col gap-4 sm:flex-row">
                <Button variant="hero" size="lg" className="hover-sink" asChild>
                  <a href="#courses">Explore Our Courses <ArrowRight className="ml-1" /></a>
                </Button>
                <Button variant="hero-outline" size="lg" className="hover-sink" asChild>
                  <Link to="/about">About Econsult Africa</Link>
                </Button>
              </motion.div>
            </div>

            {/* Portfolio at a glance */}
            <motion.div
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
              className="lg:col-span-2">
              <div className="rounded-lg border border-border bg-card p-6 card-shadow-lg">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Our course portfolio</p>
                <ul className="divide-y divide-border">
                  {courses.map((course) => (
                    <li key={course.slug}>
                      <Link to={course.path} className="group flex items-center gap-4 py-3.5">
                        <CourseIcon slug={course.slug} className="h-12 w-12" />
                        <span className="min-w-0 flex-1">
                          <span className="block font-display font-semibold text-foreground transition-colors group-hover:text-primary">{course.name}</span>
                          <CourseStatusBadge status={course.status} className="mt-1.5 border-0 bg-transparent px-0 py-0" />
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">What we do</p>
              <h2 className="mb-6 text-3xl font-bold text-foreground md:text-4xl">
                An intelligence marketplace for practical learning.
              </h2>
              <p className="mb-4 leading-relaxed text-muted-foreground">
                We believe valuable knowledge should not be confined to classrooms, institutions or specialist
                circles. Econsult Africa develops accessible digital courses and learning platforms that help people
                acquire new skills, understand complex ideas and apply knowledge in their everyday lives and work.
              </p>
              <p className="font-medium leading-relaxed text-foreground">
                Our approach combines subject expertise, structured learning, technology and practical application.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {approach.map((item) => (
                <div key={item.title} className="rounded-lg border border-border bg-card p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mb-2 font-display text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our courses */}
      <section id="courses" className="section-padding scroll-mt-24">
        <div className="container-page">
          <div className="mb-12 max-w-2xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Our courses</p>
            <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Four courses. One available today.</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Gĩkũyũ Online Classes is live and open to learners now. Economics Made Fun, AI for Work and
              Monitoring &amp; Evaluation are in development.
            </p>
          </div>
          <CourseGrid />
        </div>
      </section>

      {/* Economic intelligence heritage */}
      <section className="section-padding bg-muted/50">
        <div className="container-page">
          <div className="mb-10 max-w-2xl">
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-gold">Where we come from</p>
            <h2 className="mb-4 text-3xl font-bold text-foreground md:text-4xl">Built on economic intelligence.</h2>
            <p className="leading-relaxed text-muted-foreground">
              Econsult Africa began by explaining African economies for real decisions. That work continues, and it
              shapes how we teach: clear, grounded and useful.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {heritage.map((item) => (
              <Link key={item.href} to={item.href}
                className="group rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/40">
                <h3 className="mb-2 flex items-center justify-between font-display text-lg font-semibold text-foreground">
                  {item.label}
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="section-padding bg-primary">
        <div className="container-page text-center">
          <h2 className="mx-auto mb-4 max-w-2xl text-3xl font-bold text-primary-foreground md:text-4xl">
            Start with the course that is live today.
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-primary-foreground/75">
            Learn Gĩkũyũ at your own pace on Gĩkũyũ Online Classes, and follow the other three courses as they take shape.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button variant="gold" size="lg" className="hover-sink" asChild>
              <a href={GIKUYU_PLATFORM_URL} target="_blank" rel="noopener noreferrer">
                Explore Gĩkũyũ Online Classes <ArrowUpRight className="ml-1" />
              </a>
            </Button>
            <Button size="lg" className="hover-sink bg-primary-foreground font-display font-semibold text-primary hover:bg-primary-foreground/90" asChild>
              <Link to="/contact">Contact Econsult Africa</Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
