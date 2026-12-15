import type { Metadata } from "next";
import { getAllCommands, getAllTips } from "@/lib/data-loader";
import { TipsExplorer } from "@/components/tips/TipsExplorer";
import { CommonErrorsSection } from "@/components/tips/CommonErrorsSection";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "نکات",
  description:
    "میانبرهای کیبورد Bash، ترفندهای افزایش سرعت و نکات حرفه‌ای کار با ترمینال لینوکس به فارسی.",
  path: "/tips",
  keywords: ["میانبرهای ترمینال", "ترفندهای لینوکس", "میانبرهای Bash"],
});

export default function TipsPage() {
  const tips = getAllTips();
  const commands = getAllCommands();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-medium text-fg sm:text-3xl">
          نکات و میانبرهای ترمینال
        </h1>
        <p className="max-w-3xl text-sm leading-[1.7] text-fg-secondary">
          کلیدهای میانبر Bash و ترفندهای کاربردی برای کار سریع‌تر در خط فرمان
        </p>
      </div>

      <TipsExplorer tips={tips} commands={commands} />
      <CommonErrorsSection />
    </div>
  );
}
