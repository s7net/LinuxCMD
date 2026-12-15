"use client";

import { CopyButton } from "@/components/ui/CopyButton";
import { renderBidiText } from "@/components/ui/Latin";

const COMMON_ERRORS = [
  {
    error: "Permission denied",
    causeFa: "کاربر فعلی مجوز خواندن، نوشتن یا اجرای این فایل یا دستور را ندارد.",
    fixFa: "اگر فایل اسکریپت است مجوز اجرا (+x) بدهید؛ اگر دستور سیستمی است با sudo اجرا کنید.",
    fixCmd: "chmod +x script.sh",
  },
  {
    error: "command not found",
    causeFa: "دستور تایپ‌شده روی سیستم نصب نیست یا مسیر آن در متغیر PATH قرار ندارد.",
    fixFa: "ابتدا املای دستور را چک کنید، سپس بسته آن را با apt نصب کنید.",
    fixCmd: "sudo apt update && sudo apt install <package>",
  },
  {
    error: "No such file or directory",
    causeFa: "فایل یا پوشه موردنظر در مسیر فعلی وجود ندارد (حروف بزرگ و کوچک در لینوکس متفاوت‌اند).",
    fixFa: "مسیر فعلی و نام دقیق فایل‌ها را با pwd و ls -la بررسی کنید.",
    fixCmd: "pwd && ls -la",
  },
  {
    error: "Address already in use (EADDRINUSE)",
    causeFa: "پورتی که برنامه می‌خواهد روی آن اجرا شود (مثلاً 3000 یا 80) توسط پروسس دیگری اشغال شده است.",
    fixFa: "پروسس اشغال‌کننده پورت را با ss پیدا کرده و متوقف کنید.",
    fixCmd: "sudo ss -tulnp 'sport = :3000'",
  },
  {
    error: "No space left on device",
    causeFa: "فضای دیسک یا تعداد inodeهای پارتیشن پر شده است (معمولاً به‌خاطر فایل‌های لاگ یا کش).",
    fixFa: "پارتیشن پرشده و پوشه‌های پرحجم را با df و du پیدا کنید.",
    fixCmd: "df -h && du -sh * | sort -hr | head -n 10",
  },
  {
    error: "Connection refused",
    causeFa: "سرویس مقصد (مثل SSH، Nginx یا دیتابیس) روی آن پورت اجرا نیست یا فایروال آن را بسته است.",
    fixFa: "وضعیت سرویس و قوانین فایروال را بررسی کنید.",
    fixCmd: "sudo systemctl status nginx && sudo ufw status",
  },
] as const;

export function CommonErrorsSection() {
  return (
    <section className="space-y-5 border-t border-hairline pt-10">
      <div className="space-y-1">
        <span
          dir="ltr"
          className="block font-mono text-[11px] font-medium text-fg-muted"
        >
          TROUBLESHOOTING
        </span>
        <h2 className="text-xl font-extrabold text-fg sm:text-2xl">
          خطاهای معروف ترمینال و راه‌حل فوری
        </h2>
        <p className="text-sm text-fg-secondary">
          پرتکرارترین پیام‌های خطای لینوکس به همراه علت واقعی و دستور سریع رفع مشکل
        </p>
      </div>

      <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface">
        {COMMON_ERRORS.map((item) => (
          <div
            key={item.error}
            className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
          >
            <div className="min-w-0 flex-1 space-y-1.5 text-start">
              <div className="flex flex-wrap items-center gap-2">
                <code
                  dir="ltr"
                  style={{ unicodeBidi: "isolate" }}
                  className="rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 font-mono text-xs font-semibold text-fg"
                >
                  {item.error}
                </code>
              </div>
              <p className="text-sm leading-[1.8] text-fg">
                {renderBidiText(item.causeFa)}
              </p>
              <p className="text-xs leading-[1.8] text-fg-secondary">
                {renderBidiText(item.fixFa)}
              </p>
            </div>

            <div
              dir="ltr"
              className="flex shrink-0 items-center justify-between gap-2 rounded-md border border-hairline bg-canvas-alt px-3 py-2 lg:max-w-[44%]"
            >
              <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-xs text-fg">
                <span className="me-1.5 select-none text-fg-muted">$</span>
                {item.fixCmd}
              </code>
              <div dir="rtl">
                <CopyButton text={item.fixCmd} compact />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
