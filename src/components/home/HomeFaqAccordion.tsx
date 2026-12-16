"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { renderBidiText } from "@/components/ui/Latin";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    id: "faq-install",
    q: "آیا برای تمرین دستورات باید لینوکس روی سیستمم نصب باشد؟",
    a: "خیر. آزمایشگاه و ماموریت‌های LinuxCMD به‌صورت کامل داخل مرورگر شما و روی یک فایل‌سیستم مجازی (VFS) اجرا می‌شوند؛ بدون نیاز به نصب، ماشین مجازی یا ریسک خراب شدن فایل‌های واقعی سیستم.",
  },
  {
    id: "faq-beginner",
    q: "از صفر شروع می‌کنم؛ بهترین مسیر یادگیری در سایت چیست؟",
    a: "پیشنهاد می‌کنیم از بخش «شروع یادگیری» (/learn) و ماموریت اول شروع کنید. در ۷۷ ماموریت عملی از سطح مبتدی تا پیشرفته و چالش‌های واقعی SRE، دستورات کلیدی مثل ls، cd، grep، chmod، sed و پایپ (|) را قدم‌به‌قدم در ترمینال تمرین می‌کنید.",
  },
  {
    id: "faq-progress",
    q: "پیشرفت یادگیری و دستورات نشان‌شده من کجا ذخیره می‌شود؟",
    a: "سایت بدون نیاز به ثبت‌نام و سرور کار می‌کند و تمام پیشرفت، امتیاز XP و نشان‌شده‌های شما به‌صورت محلی در مرورگر (localStorage) ذخیره می‌شود. هر زمان بخواهید می‌توانید از صفحه «پروفایل من» با GitHub Gist همگام‌سازی کنید یا خروجی JSON بگیرید.",
  },
  {
    id: "faq-anatomy",
    q: "کالبدشکافی بصری دستورات چه کمکی می‌کند؟",
    a: "به‌جای حفظ کردن دستورات طولانی، کافی است روی هر بخش از یک دستور (مثل -tulnp یا پایپ |) هاور یا کلیک کنید تا نقش دقیق هر فلگ و آرگومان به فارسی روان توضیح داده شود.",
  },
] as const;

export function HomeFaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <div className="divide-y divide-hairline overflow-hidden border border-hairline bg-surface">
      {FAQ_ITEMS.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              aria-controls={`${item.id}-panel`}
              className="focus-ring-geist flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-start transition-colors duration-150 hover:bg-canvas-alt"
            >
              <span className="text-sm font-semibold text-fg">
                {renderBidiText(item.q)}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-4 w-4 shrink-0 text-fg-muted transition-transform duration-200",
                  isOpen && "rotate-180 text-fg"
                )}
                strokeWidth={1.75}
              />
            </button>

            <div
              id={`${item.id}-panel`}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="border-t border-hairline/70 bg-canvas-alt/40 px-5 py-4 text-sm leading-[1.9] text-fg-secondary">
                  {renderBidiText(item.a)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
