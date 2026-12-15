import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface LatinProps {
  children: ReactNode;
  mono?: boolean;
  className?: string;
}

/**
 * Isolates Latin terms (e.g. Ctrl+R, One-liners, sudo, /etc/hosts) inside Persian RTL prose
 * so bidirectional punctuation and hyphens never invert.
 */
export function Latin({ children, mono = false, className }: LatinProps) {
  return (
    <bdi
      dir="ltr"
      style={{ unicodeBidi: "isolate" }}
      className={cn(
        "inline-block",
        mono ? "font-mono text-[0.9em]" : "font-sans",
        className
      )}
    >
      {children}
    </bdi>
  );
}

const LATIN_SEGMENT_REGEX =
  /([A-Za-z0-9_./~+-]+(?:\s+[A-Za-z0-9_./~+-]+)*)/g;

/**
 * Automatically wraps Latin phrases inside Persian sentences in <Latin> (<bdi dir="ltr">).
 */
export function renderBidiText(text: string): ReactNode[] {
  const parts = text.split(LATIN_SEGMENT_REGEX);
  return parts.map((segment, index) => {
    if (index % 2 === 1 && /[A-Za-z]/.test(segment)) {
      return (
        <Latin key={index} className="font-medium text-inherit">
          {segment}
        </Latin>
      );
    }
    return segment;
  });
}
