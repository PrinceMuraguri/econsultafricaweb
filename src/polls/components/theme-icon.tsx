import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeIconProps = {
  name?: string | null;
  className?: string;
};

/**
 * Theme/category icons are stored in the database as lucide icon names
 * (e.g. "TrendingUp"). This resolves the name to the actual component so we
 * never render the raw string in the UI.
 */
export function ThemeIcon({ name, className }: ThemeIconProps) {
  if (!name) return null;
  const Cmp = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  if (!Cmp) return null;
  return <Cmp className={cn("inline-block h-4 w-4 shrink-0 align-[-0.15em]", className)} />;
}

export default ThemeIcon;
