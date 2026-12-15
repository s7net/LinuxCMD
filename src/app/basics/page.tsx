import type { Metadata } from "next";
import { getAllCategories } from "@/lib/data-loader";
import { BasicsExplorer } from "@/components/basics/BasicsExplorer";
import { buildRouteMetadata } from "@/lib/seo";
import { toFarsiDigits } from "@/lib/utils";

export const metadata: Metadata = buildRouteMetadata({
  title: "موضوعات",
  description:
    "دسته‌بندی موضوعی و فارسی پرکاربردترین دستورات لینوکس در ۳۰ موضوع به همراه کالبدشکافی بصری و مثال‌های عملی.",
  path: "/basics",
  keywords: ["موضوعات لینوکس", "چیت شیت لینوکس", "دستورات پایه لینوکس"],
});

export default function BasicsPage() {
  const categories = getAllCategories();

  return (
    <div className="mx-auto max-w-[1100px] space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-fg-muted">
          <span
            dir="ltr"
            className="font-mono text-[11px] font-medium text-fg-muted"
          >
            TOPICS // {categories.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>{toFarsiDigits(categories.length)} دسته‌بندی کامل</span>
        </div>
        <h1 className="text-2xl font-black leading-[1.35] text-fg sm:text-3xl">
          موضوعات کاربردی لینوکس
        </h1>
        <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
          مرجع کامل موضوعی دستورات لینوکس از کار با فایل‌ها و شبکه تا گیت، هوش مصنوعی و ویرایشگرهای ترمینال
        </p>
      </header>

      <BasicsExplorer categories={categories} />
    </div>
  );
}
