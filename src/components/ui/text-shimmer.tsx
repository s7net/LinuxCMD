import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TextShimmerProps {
  children: ReactNode;
  className?: string;
}

export function TextShimmer({ children, className }: TextShimmerProps) {
  return (
    <span className={cn("animate-text-shimmer", className)}>{children}</span>
  );
}
