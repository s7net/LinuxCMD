import Link from "next/link";
import { Terminal } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-hairline bg-canvas-alt">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-fg-muted sm:flex-row sm:px-6">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-fg" strokeWidth={1.75} />
          <span dir="ltr" className="font-mono text-sm font-medium text-fg">
            LinuCMD
          </span>
          <span className="text-xs text-fg-muted">
            — مرجع فارسی و تمرین تعاملی دستورات لینوکس
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <Link
            href="/basics"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            مفاهیم پایه
          </Link>
          <Link
            href="/commands"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            بانک دستورات
          </Link>
          <Link
            href="/learn"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            ماموریت‌ها
          </Link>
          <Link
            href="/playground"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            آزمایشگاه
          </Link>
          <Link
            href="/tips"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            نکات طلایی
          </Link>
          <Link
            href="/tools"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            ابزارهای تعاملی
          </Link>
          <Link
            href="/progress"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            نشان‌شده‌ها
          </Link>
          <a
            href="https://github.com/s7net/LinuxCMD"
            target="_blank"
            rel="noopener noreferrer"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            گیتهاب
          </a>
        </div>
      </div>
    </footer>
  );
}
