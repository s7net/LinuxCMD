"use client";

import { useState } from "react";
import { ChmodCalculator } from "@/components/tools/ChmodCalculator";
import { CrontabBuilder } from "@/components/tools/CrontabBuilder";
import { cn } from "@/lib/utils";

type ToolTab = "chmod" | "crontab";

export function ToolsWorkspace() {
  const [activeTab, setActiveTab] = useState<ToolTab>("chmod");

  return (
    <div className="space-y-10">
      {/* Centered Sharp Tab Switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="انتخاب ابزار"
          className="inline-flex border border-hairline bg-canvas-alt p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "chmod"}
            onClick={() => setActiveTab("chmod")}
            className={cn(
              "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-2 rounded-[2px] px-4 text-xs transition-colors duration-150",
              activeTab === "chmod"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            <span>مجوز فایل</span>
            <span dir="ltr" className="font-mono text-[11px] opacity-75">
              chmod
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "crontab"}
            onClick={() => setActiveTab("crontab")}
            className={cn(
              "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-2 rounded-[2px] px-4 text-xs transition-colors duration-150",
              activeTab === "crontab"
                ? "bg-fg font-semibold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            <span>زمان‌بندی خودکار</span>
            <span dir="ltr" className="font-mono text-[11px] opacity-75">
              crontab
            </span>
          </button>
        </div>
      </div>

      {/* Focused Single-Tool Canvas */}
      <div key={activeTab} className="animate-page-enter">
        {activeTab === "chmod" ? <ChmodCalculator /> : <CrontabBuilder />}
      </div>
    </div>
  );
}
