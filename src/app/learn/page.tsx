import type { Metadata } from "next";
import { getAllScenarios } from "@/lib/data-loader";
import { LearnListClient } from "@/components/learn/LearnListClient";
import { buildRouteMetadata } from "@/lib/seo";
import { toFarsiDigits } from "@/lib/utils";

export const metadata: Metadata = buildRouteMetadata({
  title: "شروع یادگیری",
  description:
    "یادگیری عملی و گام‌به‌گام دستورات لینوکس در قالب ۵۰ ماموریت تعاملی از مبتدی تا پیشرفته داخل ترمینال شبیه‌سازی‌شده مرورگر.",
  path: "/learn",
  keywords: ["آموزش تعاملی لینوکس", "تمرین لینوکس آنلاین", "یادگیری ترمینال"],
});

export default function LearnPage() {
  const scenarios = getAllScenarios();

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-fg-muted">
          <span
            dir="ltr"
            className="font-mono text-[11px] font-medium text-fg-muted"
          >
            MISSIONS // {scenarios.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{toFarsiDigits(scenarios.length)} ماموریت عملی + کوییز</span>
        </div>
        <h1 className="text-2xl font-black leading-[1.35] text-fg sm:text-3xl">
          شروع یادگیری تعاملی
        </h1>
        <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
          دستورات لینوکس را مرحله‌به‌مرحله در ترمینال واقعی مرورگر تمرین کنید و
          بازخورد زنده بگیرید
        </p>
      </header>

      <LearnListClient scenarios={scenarios} />
    </div>
  );
}
