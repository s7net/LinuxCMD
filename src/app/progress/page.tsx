import type { Metadata } from "next";
import { getAllCommands, getAllScenarios } from "@/lib/data-loader";
import { ProgressDashboardClient } from "@/components/progress/ProgressDashboardClient";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "نشان‌شده‌ها",
  description:
    "مشاهده دستورات نشان‌شده، پیشرفت یادگیری لینوکس و پشتیبان‌گیری از اطلاعات در مرورگر.",
  path: "/progress",
});

export default function ProgressPage() {
  const commands = getAllCommands();
  const scenarios = getAllScenarios();

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold leading-[1.4] text-fg sm:text-3xl">
          پیشرفت و نشان‌شده‌ها
        </h1>
        <p className="max-w-[65ch] text-sm leading-[1.85] text-fg-secondary">
          دستورات ذخیره‌شده، وضعیت ماموریت‌ها و پشتیبان‌گیری از پیشرفت یادگیری شما
        </p>
      </div>

      <ProgressDashboardClient commands={commands} scenarios={scenarios} />
    </div>
  );
}
