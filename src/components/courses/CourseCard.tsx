import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CourseIcon from "./CourseIcon";
import CourseStatusBadge from "./CourseStatusBadge";
import type { Course } from "@/data/courses";

const CourseCard = ({ course }: { course: Course }) => (
  <article className="flex h-full flex-col rounded-lg border border-border bg-card p-6 md:p-8 card-shadow transition-shadow hover:card-shadow-lg">
    <div className="flex items-start justify-between gap-4">
      <CourseIcon slug={course.slug} className="h-16 w-16 md:h-20 md:w-20" />
      <CourseStatusBadge status={course.status} />
    </div>
    <h3 className="mt-6 text-2xl font-bold text-foreground">{course.name}</h3>
    <p className="mt-2 font-medium text-foreground">{course.tagline}</p>
    <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{course.description}</p>

    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
      {course.platformUrl ? (
        <>
          <Button variant="hero" className="hover-sink" asChild>
            <a href={course.platformUrl} target="_blank" rel="noopener noreferrer">
              {course.cardCta} <ArrowUpRight />
            </a>
          </Button>
          <Button variant="ghost" asChild>
            <Link to={course.path}>About this course</Link>
          </Button>
        </>
      ) : (
        <Button variant="hero-outline" className="hover-sink" asChild>
          <Link to={course.path}>
            {course.cardCta} <ArrowRight />
          </Link>
        </Button>
      )}
    </div>
    {!course.platformUrl && (
      <p className="mt-3 text-xs text-muted-foreground">The learning platform for this course is currently in development.</p>
    )}
  </article>
);

export default CourseCard;
