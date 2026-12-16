import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Layout from "@/components/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import CourseIcon from "./CourseIcon";
import CourseStatusBadge from "./CourseStatusBadge";
import { interestLink, type Course } from "@/data/courses";

interface CoursePageShellProps {
  course: Course;
  seoTitle: string;
  seoDescription: string;
  /** Short lead-in shown before the colon-style headline, e.g. "AI for Work" */
  kicker?: string;
  headline: string;
  lead: string;
  /** Label for the live-platform button (available courses only) */
  platformCta?: string;
  closingTitle: string;
  closingText: string;
  children: ReactNode;
}

const CourseCtas = ({ course, platformCta, onDark }: { course: Course; platformCta?: string; onDark?: boolean }) =>
  course.platformUrl ? (
    <Button variant="hero" size="lg" className="hover-sink" asChild>
      <a href={course.platformUrl} target="_blank" rel="noopener noreferrer">
        {platformCta || course.cardCta} <ArrowUpRight />
      </a>
    </Button>
  ) : (
    <Button variant="hero" size="lg" className="hover-sink" asChild>
      <Link to={interestLink(course)}>Register Your Interest</Link>
    </Button>
  );

const CoursePageShell = ({
  course, seoTitle, seoDescription, kicker, headline, lead, platformCta, closingTitle, closingText, children,
}: CoursePageShellProps) => (
  <Layout>
    <SEO title={seoTitle} description={seoDescription} path={course.path} />

    <section className="py-14 md:py-20">
      <div className="container-page">
        <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> All Econsult Africa courses
        </Link>

        <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-[auto,1fr] lg:gap-14">
          <CourseIcon slug={course.slug} className="h-24 w-24 md:h-32 md:w-32" />
          <div className="max-w-3xl">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs uppercase tracking-widest text-gold">An Econsult Africa course</span>
              <CourseStatusBadge status={course.status} />
            </div>
            <h1 className="text-4xl font-bold leading-[1.1] text-foreground md:text-5xl">
              {kicker && <span className="block text-primary">{kicker}</span>}
              {headline}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{lead}</p>
            {course.status === "in-development" && (
              <p className="mt-4 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Currently in development.</span>{" "}
                The digital learning platform for this course is not yet open. This page introduces the subject and the direction of the course.
              </p>
            )}
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <CourseCtas course={course} platformCta={platformCta} />
              <Button variant="hero-outline" size="lg" className="hover-sink" asChild>
                <Link to="/courses">See All Courses</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>

    {children}

    <section className="section-padding bg-primary">
      <div className="container-page text-center">
        <h2 className="mx-auto max-w-2xl text-3xl font-bold text-primary-foreground md:text-4xl">{closingTitle}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-primary-foreground/75">{closingText}</p>
        <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
          <CourseCtas course={course} platformCta={platformCta} />
          <Button size="lg" className="hover-sink bg-primary-foreground font-display font-semibold text-primary hover:bg-primary-foreground/90" asChild>
            <Link to="/">Back to Econsult Africa</Link>
          </Button>
        </div>
      </div>
    </section>
  </Layout>
);

export default CoursePageShell;
