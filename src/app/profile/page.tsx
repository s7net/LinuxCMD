import type { Metadata } from "next";
import {
  getAllCategories,
  getAllCommands,
  getAllScenarios,
} from "@/lib/data-loader";
import { ProgressDashboardClient } from "@/components/progress/ProgressDashboardClient";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "پروفایل من",
  description:
    "پروفایل یادگیری لینوکس، دستورات نشان‌شده و همگام‌سازی پیشرفت با GitHub Gist.",
  path: "/profile",
});

export default function ProfilePage() {
  const categories = getAllCategories();
  const commands = getAllCommands();
  const scenarios = getAllScenarios();

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-12">
      <ProgressDashboardClient
        categories={categories}
        commands={commands}
        scenarios={scenarios}
      />
    </div>
  );
}
