import type { CommandToken } from "@/types/schema";
import { TOKEN_ROLE_STYLES } from "@/components/anatomy/token-styles";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface TokenDetailCardProps {
  token: CommandToken;
  index?: number;
  compact?: boolean;
}

export function TokenDetailCard({
  token,
  index,
  compact = false,
}: TokenDetailCardProps) {
  const style = TOKEN_ROLE_STYLES[token.role];

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        compact && "border-b border-hairline/70 pb-3 last:border-b-0 last:pb-0"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {typeof index === "number" && compact && (
            <span className="text-xs tabular-nums text-fg-muted">
              {toFarsiDigits(index + 1)}.
            </span>
          )}
          <span className="text-sm font-semibold text-fg">
            {renderBidiText(token.titleFa)}
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
              style.badgeClass
            )}
          >
            {style.labelFa}
          </span>
        </div>

        <code
          dir="ltr"
          style={{ unicodeBidi: "isolate" }}
          className={cn(
            "shrink-0 rounded-[5px] bg-canvas-alt px-2 py-0.5 font-mono text-xs font-medium",
            style.textColor
          )}
        >
          {token.part}
        </code>
      </div>

      <p className="max-w-[65ch] text-sm leading-[1.85] text-fg-secondary">
        {renderBidiText(token.explanationFa)}
      </p>
    </div>
  );
}
