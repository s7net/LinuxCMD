import type { Metadata } from "next";
import { getAllScenarios } from "@/lib/data-loader";
import { LearnListClient } from "@/components/learn/LearnListClient";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "شروع یادگیری",
  description:
    "یادگیری عملی و گام‌به‌گام دستورات لینوکس در قالب ۶ ماموریت تعاملی داخل ترمینال شبیه‌سازی‌شده مرورگر.",
  path: "/learn",
  keywords: ["آموزش تعاملی لینوکس", "تمرین لینوکس آنلاین", "یادگیری ترمینال"],
});

export default function LearnPage() {
  const scenarios = getAllScenarios();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-medium text-fg sm:text-3xl">
          ماموریت‌های یادگیری تعاملی
        </h1>
        <p className="max-w-3xl text-sm leading-[1.7] text-fg-secondary">
          تمرین مرحله‌به‌مرحله دستورات لینوکس با بازخورد زنده روی فایل‌سیستم شبیه‌سازی‌شده
        </p>
      </div>

      <LearnListClient scenarios={scenarios} />
    </div>
  );
}
