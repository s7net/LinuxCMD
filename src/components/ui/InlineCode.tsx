import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface InlineCodeProps {
  children: ReactNode;
  className?: string;
}

export function InlineCode({ children, className }: InlineCodeProps) {
  return (
    <code
      dir="ltr"
      style={{ unicodeBidi: "isolate" }}
      className={cn(
        "inline-block rounded-[5px] border border-hairline bg-canvas-alt px-1.5 py-0.5 font-mono text-[13px] font-normal text-fg",
        className
      )}
    >
      {children}
    </code>
  );
}
