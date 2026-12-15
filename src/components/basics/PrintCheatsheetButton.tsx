"use client";

import { Printer } from "lucide-react";

export function PrintCheatsheetButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-hairline bg-surface px-3 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:border-hairline-strong hover:bg-raised hover:text-fg"
    >
      <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
      <span>چاپ / PDF</span>
    </button>
  );
}
