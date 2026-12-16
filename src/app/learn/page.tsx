import type { Metadata } from "next";
import { getAllScenarios } from "@/lib/data-loader";
import { LearnListClient } from "@/components/learn/LearnListClient";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "شروع یادگیری",
  description:
    "یادگیری عملی و گام‌به‌گام دستورات لینوکس در قالب ۷۷ ماموریت تعاملی از مبتدی تا استاد بزرگ داخل ترمینال شبیه‌سازی‌شده مرورگر.",
  path: "/learn",
  keywords: ["آموزش تعاملی لینوکس", "تمرین لینوکس آنلاین", "یادگیری ترمینال"],
});

export default function LearnPage() {
  const scenarios = getAllScenarios();

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
      <LearnListClient scenarios={scenarios} />
    </div>
  );
}
