import Link from "next/link";
import { TuxLogo } from "@/components/ui/TuxLogo";

export function Footer() {
  return (
    <footer className="mt-auto overflow-hidden border-t border-hairline bg-canvas-alt">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 pt-8 pb-4 text-sm text-fg-muted sm:flex-row sm:px-6">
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

      {/* Giant Laravel-style cropped bottom wordmark */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none flex w-full select-none justify-center overflow-hidden pt-4"
      >
        <span
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 72%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 72%, transparent 100%)",
          }}
          className="translate-y-[24%] whitespace-nowrap font-mono text-[clamp(3.75rem,16vw,13.5rem)] font-black leading-[1.05] tracking-[-0.06em] text-fg/[0.09]"
        >
          LinuxCMD
        </span>
      </div>
    </footer>
  );
}
