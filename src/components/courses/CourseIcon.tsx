import thonjo from "@/assets/courses/thonjo.png.asset.json";
import { cn } from "@/lib/utils";
import type { CourseSlug } from "@/data/courses";

interface CourseIconProps {
  slug: CourseSlug;
  /** Sets the size, e.g. "h-16 w-16" */
  className?: string;
}

const tile = "inline-flex shrink-0 items-center justify-center rounded-[22%] overflow-hidden";

/** Course marks. Gĩkũyũ uses the existing Thonjo bird; the other three are original Econsult-styled marks. */
const CourseIcon = ({ slug, className }: CourseIconProps) => {
  if (slug === "gikuyu-online-classes") {
    return (
      <img
        src={thonjo.url}
        alt="Thonjo the weaverbird, the Gĩkũyũ Online Classes mascot"
        className={cn("shrink-0 rounded-[22%] object-cover", className)}
        loading="lazy"
      />
    );
  }

  if (slug === "economics-made-fun") {
    return (
      <span className={cn(tile, "bg-accent/15", className)} role="img" aria-label="Economics Made Fun">
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" aria-hidden="true">
          <rect x="13" y="39" width="8" height="12" rx="2" fill="hsl(var(--primary))" opacity="0.45" />
          <rect x="25" y="32" width="8" height="19" rx="2" fill="hsl(var(--primary))" opacity="0.7" />
          <rect x="37" y="25" width="8" height="26" rx="2" fill="hsl(var(--primary))" />
          <path d="M12 31 C22 29 31 22 43 17" stroke="hsl(var(--accent))" strokeWidth="3" strokeLinecap="round" />
          <path d="M50 6 L52 12 L58 14 L52 16 L50 22 L48 16 L42 14 L48 12 Z" fill="hsl(var(--accent))" />
        </svg>
      </span>
    );
  }

  if (slug === "ai-for-work") {
    return (
      <span className={cn(tile, "bg-foreground", className)} role="img" aria-label="AI for Work">
        <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" aria-hidden="true">
          <circle cx="25" cy="32" r="13" stroke="hsl(var(--background))" strokeWidth="3" />
          <rect x="28" y="19" width="26" height="26" rx="7" stroke="hsl(var(--background))" strokeWidth="3" opacity="0.6" />
          <path d="M33 23 L35.2 29.8 L42 32 L35.2 34.2 L33 41 L30.8 34.2 L24 32 L30.8 29.8 Z" fill="hsl(var(--accent))" />
        </svg>
      </span>
    );
  }

  return (
    <span className={cn(tile, "bg-primary", className)} role="img" aria-label="Monitoring & Evaluation">
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none" aria-hidden="true">
        <path d="M13 47 L26 37 L37 42 L48 23" stroke="hsl(var(--primary-foreground))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        <circle cx="13" cy="47" r="4" fill="hsl(var(--primary-foreground))" />
        <circle cx="26" cy="37" r="4" fill="hsl(var(--primary-foreground))" />
        <circle cx="37" cy="42" r="4" fill="hsl(var(--primary-foreground))" />
        <circle cx="48" cy="22" r="9" fill="hsl(var(--accent))" />
        <path d="M44 22 L47 25 L52.5 19" stroke="hsl(var(--accent-foreground))" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
};

export default CourseIcon;
