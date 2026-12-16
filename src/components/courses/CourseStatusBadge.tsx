import { cn } from "@/lib/utils";
import type { CourseStatus } from "@/data/courses";

const CourseStatusBadge = ({ status, className }: { status: CourseStatus; className?: string }) => {
  const available = status === "available";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider",
        available ? "border-success/30 bg-success/10 text-success" : "border-border bg-muted text-muted-foreground",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", available ? "bg-success" : "bg-primary/60")} />
      {available ? "Available" : "In Development"}
    </span>
  );
};

export default CourseStatusBadge;
