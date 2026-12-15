"use client";

import { useState } from "react";
import { ChmodCalculator } from "@/components/tools/ChmodCalculator";
import { CrontabBuilder } from "@/components/tools/CrontabBuilder";
import { TarFindBuilder } from "@/components/tools/TarFindBuilder";
import { RegexGrepTester } from "@/components/tools/RegexGrepTester";
import { PackageManagersGuide } from "@/components/tools/PackageManagersGuide";
import { cn } from "@/lib/utils";

type ToolTab = "chmod" | "crontab" | "tar-find" | "regex" | "pkg";

const TABS: { id: ToolTab; labelFa: string; code: string }[] = [
  { id: "chmod", labelFa: "مجوز فایل", code: "chmod" },
  { id: "crontab", labelFa: "زمان‌بندی", code: "crontab" },
  { id: "tar-find", labelFa: "آرشیو و جستجو", code: "tar / find" },
  { id: "regex", labelFa: "تستر الگو", code: "grep" },
  { id: "pkg", labelFa: "پکیج‌منیجرها", code: "apt / pacman" },
];

export function ToolsWorkspace() {
  const [activeTab, setActiveTab] = useState<ToolTab>("chmod");

  return (
    <div className="space-y-10">
      {/* Centered Sharp Tab Switcher */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="انتخاب ابزار"
          className="inline-flex flex-wrap justify-center gap-1 border border-hairline bg-canvas-alt p-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-2 rounded-[2px] px-3.5 text-xs transition-colors duration-150",
                  isActive
                    ? "bg-fg font-semibold text-canvas"
                    : "text-fg-secondary hover:text-fg"
                )}
              >
                <span>{tab.labelFa}</span>
                <span dir="ltr" className="font-mono text-[11px] opacity-75">
                  {tab.code}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Single-Tool Canvas */}
      <div key={activeTab} className="animate-page-enter">
        {activeTab === "chmod" && <ChmodCalculator />}
        {activeTab === "crontab" && <CrontabBuilder />}
        {activeTab === "tar-find" && <TarFindBuilder />}
        {activeTab === "regex" && <RegexGrepTester />}
        {activeTab === "pkg" && <PackageManagersGuide />}
      </div>
    </div>
  );
}
