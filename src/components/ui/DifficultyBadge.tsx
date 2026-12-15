import { cn } from "@/lib/utils";

export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

export interface DifficultyBadgeProps {
  level: DifficultyLevel;
  className?: string;
}

const DIFFICULTY_STYLES: Record<
  DifficultyLevel,
  { labelFa: string; dotClass: string; badgeClass: string }
> = {
  beginner: {
    labelFa: "مبتدی",
    dotClass: "bg-emerald-500",
    badgeClass:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  intermediate: {
    labelFa: "متوسط",
    dotClass: "bg-amber-500",
    badgeClass:
      "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  advanced: {
    labelFa: "پیشرفته",
    dotClass: "bg-rose-500",
    badgeClass:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};

export function DifficultyBadge({ level, className }: DifficultyBadgeProps) {
  const meta = DIFFICULTY_STYLES[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium leading-none",
        meta.badgeClass,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-2 w-2 shrink-0 rounded-full", meta.dotClass)}
      />
      <span>{meta.labelFa}</span>
    </span>
  );
}
