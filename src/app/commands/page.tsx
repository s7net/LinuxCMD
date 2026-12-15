import type { Metadata } from "next";
import { getAllCategories, getAllCommands } from "@/lib/data-loader";
import { CommandsExplorer } from "@/components/commands/CommandsExplorer";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "دستورات",
  description:
    "فهرست دسته‌بندی‌شده و فارسی ۸۰ دستور کلیدی لینوکس همراه با توضیح مفهومی، فلگ‌های پرکاربرد و مثال‌های کالبدشکافی‌شده.",
  path: "/commands",
  keywords: ["بانک دستورات لینوکس", "لیست دستورات لینوکس", "مرجع لینوکس فارسی"],
});

export default function CommandsPage() {
  const commands = getAllCommands();
  const categories = getAllCategories();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-medium text-fg sm:text-3xl">
          بانک دستورات لینوکس
        </h1>
        <p className="max-w-3xl text-sm leading-[1.7] text-fg-secondary">
          فهرست دسته‌بندی‌شده و شماره‌گذاری‌شده دستورات با توضیح مفهومی فارسی، فلگ‌های پرکاربرد و مثال‌های کالبدشکافی‌شده
        </p>
      </div>

      <CommandsExplorer commands={commands} categories={categories} />
    </div>
  );
}
