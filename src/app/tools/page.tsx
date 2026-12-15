import type { Metadata } from "next";
import { ToolsWorkspace } from "@/components/tools/ToolsWorkspace";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "ابزارها",
  description:
    "ماشین‌حساب آنلاین مجوزهای لینوکس (chmod) و سازنده و مفسر فارسی زمان‌بندی crontab.",
  path: "/tools",
  keywords: ["ماشین حساب chmod", "مفسر crontab", "ابزارهای لینوکس"],
});

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <ToolsWorkspace />
    </div>
  );
}
