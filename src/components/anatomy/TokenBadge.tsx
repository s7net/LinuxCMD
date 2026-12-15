"use client";

import type { CommandToken } from "@/types/schema";
import { TOKEN_ROLE_STYLES } from "@/components/anatomy/token-styles";
import { cn } from "@/lib/utils";

export interface TokenBadgeProps {
  token: CommandToken;
  index: number;
  isActive: boolean;
  onActivate: (index: number) => void;
  onSelect: (index: number) => void;
}

export function TokenBadge({
  token,
  index,
  isActive,
  onActivate,
  onSelect,
}: TokenBadgeProps) {
  const style = TOKEN_ROLE_STYLES[token.role];

  return (
    <button
      type="button"
      dir="ltr"
      style={{ unicodeBidi: "isolate" }}
      onMouseEnter={() => onActivate(index)}
      onFocus={() => onActivate(index)}
      onClick={() => onSelect(index)}
      aria-pressed={isActive}
      className={cn(
        "focus-ring-geist inline-flex shrink-0 cursor-pointer items-center rounded-[5px] border-b-2 px-1.5 py-0.5 font-mono text-[13.5px] font-medium leading-6 transition-all duration-150",
        style.textColor,
        isActive
          ? cn(style.activeBg, style.activeBorder)
          : "border-transparent hover:bg-raised"
      )}
    >
      {token.part}
    </button>
  );
}
