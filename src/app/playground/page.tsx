import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllCommands } from "@/lib/data-loader";
import { PlaygroundClient } from "@/components/playground/PlaygroundClient";
import { buildRouteMetadata } from "@/lib/seo";

export const metadata: Metadata = buildRouteMetadata({
  title: "آزمایشگاه",
  description:
    "ترمینال آنلاین لینوکس در مرورگر با ۳۰ دستور واقعی، ۳ محیط تمرینی آماده، درخت فایل زنده و کالبدشکاف فارسی.",
  path: "/playground",
  keywords: ["ترمینال آنلاین لینوکس", "شبیه‌ساز لینوکس", "آزمایشگاه لینوکس"],
});

export default function PlaygroundPage() {
  const commands = getAllCommands();

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold leading-[1.4] text-fg sm:text-3xl">
          آزمایشگاه ترمینال
        </h1>
        <p className="max-w-[65ch] text-sm leading-[1.85] text-fg-secondary">
          در سه محیط آماده، دستورات لینوکس را بدون نگرانی اجرا کنید، تغییرات فایل‌ها را زنده ببینید و هر دستور دلخواه را کالبدشکافی کنید
        </p>
      </div>

      <Suspense
        fallback={
          <div className="rounded-xl border border-hairline bg-canvas-alt p-8 text-center text-sm text-fg-muted">
            در حال آماده‌سازی آزمایشگاه...
          </div>
        }
      >
        <PlaygroundClient commands={commands} />
      </Suspense>
    </div>
  );
}
