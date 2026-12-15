import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "emerald" | "cyan" | "amber" | "rose" | "violet";

export interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "border-hairline bg-raised text-fg-secondary",
  emerald:
    "border-[var(--ds-green-300)] bg-[var(--ds-green-100)] text-[var(--ds-green-900)]",
  cyan: "border-[var(--ds-blue-300)] bg-[var(--ds-blue-100)] text-[var(--ds-blue-900)]",
  amber:
    "border-[var(--ds-amber-300)] bg-[var(--ds-amber-100)] text-[var(--ds-amber-900)]",
  rose: "border-[var(--ds-red-300)] bg-[var(--ds-red-100)] text-[var(--ds-red-900)]",
  violet:
    "border-[var(--ds-purple-300)] bg-[var(--ds-purple-100)] text-[var(--ds-purple-900)]",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
