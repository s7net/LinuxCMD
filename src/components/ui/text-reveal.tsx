"use client";

import { cn } from "@/lib/utils";

export interface TextRevealLine {
  text: string;
  className?: string;
}

export interface TextRevealProps {
  lines: (string | TextRevealLine)[];
  as?: "h1" | "h2" | "h3" | "p" | "div";
  staggerMs?: number;
  initialDelayMs?: number;
  className?: string;
}

export function TextReveal({
  lines,
  as: Tag = "h1",
  staggerMs = 110,
  initialDelayMs = 40,
  className,
}: TextRevealProps) {
  const normalized: TextRevealLine[] = lines.map((line) =>
    typeof line === "string" ? { text: line } : line
  );

  const fullText = normalized.map((l) => l.text).join(" ");

  return (
    <Tag aria-label={fullText} className={className}>
      {normalized.map((line, index) => (
        <span
          key={`${line.text}-${index}`}
          aria-hidden="true"
          style={{
            animationDelay: `${initialDelayMs + index * staggerMs}ms`,
          }}
          className={cn("animate-text-reveal block", line.className)}
        >
          {line.text}
        </span>
      ))}
    </Tag>
  );
}
