import Link from "next/link";
import { TuxLogo } from "@/components/ui/TuxLogo";
import { FooterWordmark } from "@/components/layout/FooterWordmark";

export function Footer() {
  return (
    <footer className="mt-auto overflow-hidden border-t border-hairline bg-canvas-alt">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 pt-7 pb-1 text-sm text-fg-muted sm:flex-row sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 text-center sm:justify-start">
          <TuxLogo className="h-5 w-5 text-fg" />
          <span dir="ltr" className="font-mono text-sm font-medium text-fg">
            LinuxCMD
          </span>
          <span className="text-xs text-fg-muted">
            — مرجع فارسی و تمرین تعاملی دستورات لینوکس
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs sm:justify-end">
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
            href="/profile"
            className="text-fg-secondary transition-colors duration-150 hover:text-fg"
          >
            پروفایل من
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

      <p className="px-4 pt-4 text-center text-xs text-fg-muted">
        ساخته‌ی{" "}
        <a
          href="https://s7net.ir/fa/"
          target="_blank"
          rel="noopener"
          className="text-fg-secondary transition-colors duration-150 hover:text-fg"
        >
          امیرحسین سلیمانی
        </a>
      </p>

      {/* Giant Laravel-style cropped bottom wordmark with cursor metallic sheen */}
      <FooterWordmark />
    </footer>
  );
}
