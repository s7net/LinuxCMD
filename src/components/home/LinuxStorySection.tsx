"use client";

import { useEffect, useRef, useState } from "react";
import {
  Code2,
  GitBranch,
  Globe,
  Mail,
  Package,
  Rocket,
} from "lucide-react";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

const CHAPTERS = [
  {
    year: "1983",
    icon: Code2,
    subtitle: "ریشه‌های آزادی نرم‌افزار",
    titleFa: "رویای ریچارد استالمن و پروژه GNU",
    bodyFa:
      "در دهه ۸۰ میلادی سیستم‌عامل Unix بسیار قدرتمند اما گران و انحصاری بود. ریچارد استالمن پروژه GNU (مخفف GNU's Not Unix) را با هدف ساخت یک سیستم‌عامل کاملاً آزاد آغاز کرد و ابزارهای حیاتی مثل کامپایلر gcc، شل bash و دستورات پایه‌ای مثل grep و ls را ساخت؛ اما یک قطعه مهم هنوز کامل نشده بود: هسته یا کرنل (Kernel).",
  },
  {
    year: "1991",
    icon: Mail,
    subtitle: "جرقه‌ای در هلسینکی",
    titleFa: "ایمیل دانشجویی لینوس توروالدز و نام Linux",
    bodyFa:
      "لینوس توروالدز، دانشجوی ۲۱ ساله دانشگاه هلسینکی فنلاند، برای یادگیری معماری پردازنده جدید Intel 386 شروع به نوشتن یک برنامه ترمینال ساده کرد که خیلی زود به یک کرنل واقعی تبدیل شد. او ابتدا نام پروژه را Freax گذاشت، اما مدیر سرور دانشگاه (آری لمکه) هنگام انتشار نسخه 0.01 با حدود ۱۰٬۰۰۰ خط کد، نام پوشه را Linux گذاشت و این نام برای همیشه ماندگار شد.",
  },
  {
    year: "1992",
    icon: Globe,
    subtitle: "مدل توسعه متن‌باز",
    titleFa: "انتشار با مجوز GPL و همکاری جهانی",
    bodyFa:
      "لینوس در سال ۱۹۹۲ تصمیم سرنوشت‌سازی گرفت و کرنل لینوکس را تحت مجوز GNU GPL v2 منتشر کرد. این تصمیم باعث شد کرنل لینوکس با ابزارهای آماده پروژه GNU ترکیب شود و سیستم‌عامل کامل GNU/Linux متولد گردد. از آن پس هزاران برنامه‌نویس از سراسر جهان بدون نیاز به حضور در یک شرکت، کدهایشان را از طریق اینترنت برای بهبود آن می‌فرستادند.",
  },
  {
    year: "1993–1996",
    icon: Package,
    subtitle: "توزیع‌ها و نماد پنگوئن",
    titleFa: "تولد Debian، Red Hat و پنگوئن تاکس (Tux)",
    bodyFa:
      "برای اینکه کاربران عادی مجبور نباشند کرنل و برنامه‌ها را دستی کامپایل کنند، اولین توزیع‌ها مثل Slackware، Debian و Red Hat شکل گرفتند. در سال ۱۹۹۶ نیز پس از آنکه یک پنگوئن کوچک در باغ‌وحشی در استرالیا انگشت لینوس را گاز گرفت، لری اوینگ نماد دوست‌داشتنی پنگوئن نشسته (Tux) را به عنوان چهره رسمی لینوکس طراحی کرد.",
  },
  {
    year: "2005–2008",
    icon: GitBranch,
    subtitle: "تغییر دنیای نرم‌افزار",
    titleFa: "تولد Git برای کرنل و انفجار Android",
    bodyFa:
      "توسعه کرنل لینوکس آن‌قدر بزرگ شد که ابزارهای قدیمی دیگر جوابگوی هزاران برنامه‌نویس نبودند؛ به همین دلیل لینوس در سال ۲۰۰۵ سیستم کنترل نسخه Git را در کمتر از دو هفته نوشت که امروز کل دنیای برنامه‌نویسی روی آن می‌چرخد. سه سال بعد نیز گوگل سیستم‌عامل Android را بر پایه کرنل لینوکس معرفی کرد و لینوکس را به جیب میلیاردها نفر برد.",
  },
  {
    year: "امروز",
    icon: Rocket,
    subtitle: "از کلود تا مریخ",
    titleFa: "ستون فقرات اینترنت، هوش مصنوعی و فضا",
    bodyFa:
      "امروز کرنل لینوکس بیش از ۳۰ میلیون خط کد دارد. بالای ۹۵٪ سرورهای وب، ۱۰۰٪ از ۵۰۰ ابرکامپیوتر برتر جهان، زیرساخت کانتینرهای Docker و Kubernetes، سرورهای آموزش مدل‌های هوش مصنوعی و حتی بالگرد Ingenuity ناسا روی سیاره مریخ، همگی روی همان پروژه «سرگرمی دانشجویی» سال ۱۹۹۱ اجرا می‌شوند.",
  },
] as const;

const FUN_FACTS = [
  {
    label: "نام اولیه پروژه",
    value: "Freax",
    noteFa: "ترکیب Free + Freak + X که مدیر سرور دانشگاه به Linux تغییرش داد",
  },
  {
    label: "میراث جانبی لینوکس",
    value: "Git (2005)",
    noteFa: "لینوس گیت را صرفاً برای مدیریت کدهای کرنل لینوکس اختراع کرد",
  },
  {
    label: "فراتر از زمین",
    value: "Mars 2021",
    noteFa: "اولین پرواز کنترل‌شده روی مریخ توسط ناسا با سیستم‌عامل لینوکس انجام شد",
  },
] as const;

export function LinuxStorySection() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [fillPercent, setFillPercent] = useState(0);
  const [reachedIndex, setReachedIndex] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setFillPercent(100);
      setReachedIndex(CHAPTERS.length - 1);
      return;
    }

    let rafId = 0;

    function updateProgress() {
      const container = timelineRef.current;
      if (!container) return;

      const triggerY = window.innerHeight * 0.68;
      const rect = container.getBoundingClientRect();
      const rawProgress = (triggerY - rect.top) / Math.max(1, rect.height);
      const clamped = Math.min(1, Math.max(0, rawProgress));
      setFillPercent(clamped * 100);

      let latestReached = 0;
      itemRefs.current.forEach((el, idx) => {
        if (!el) return;
        const itemRect = el.getBoundingClientRect();
        if (itemRect.top <= triggerY) {
          latestReached = idx;
        }
      });
      setReachedIndex(latestReached);
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    }

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section className="space-y-10">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <span
            dir="ltr"
            className="block font-mono text-[11px] font-medium text-fg-muted"
          >
            04 // ORIGIN TIMELINE
          </span>
          <h2 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
            داستان لینوکس؛ از یک ایمیل دانشجویی تا تسخیر اینترنت و مریخ
          </h2>
          <p className="max-w-2xl text-sm leading-[1.9] text-fg-secondary">
            با اسکرول کردن، مسیر ۴۰ ساله شکل‌گیری لینوکس را قدم‌به‌قدم دنبال کنید.
          </p>
        </div>

        <span className="rounded-[2px] border border-hairline bg-canvas-alt px-2.5 py-1 text-xs tabular-nums text-fg-muted">
          فصل {toFarsiDigits(reachedIndex + 1)} از{" "}
          {toFarsiDigits(CHAPTERS.length)}
        </span>
      </div>

      {/* Original 1991 Quote + Persian Translation */}
      <blockquote className="rounded-xl border border-hairline bg-canvas-alt p-5 sm:p-6">
        <p
          dir="ltr"
          className="font-mono text-xs leading-6 text-fg sm:text-[13px]"
        >
          &ldquo;Hello everybody out there using minix — I&apos;m doing a (free)
          operating system (just a hobby, won&apos;t be big and professional
          like gnu) for 386(486) AT clones.&rdquo;
        </p>
        <p className="mt-3 border-t border-hairline pt-3 text-xs leading-[1.85] text-fg-secondary">
          «سلام به همه کاربران Minix؛ دارم یک سیستم‌عامل رایگان می‌سازم (فقط یک
          سرگرمی است و قرار نیست بزرگ و حرفه‌ای مثل GNU شود) برای کامپیوترهای
          386.»
        </p>
        <footer
          dir="ltr"
          className="mt-2 font-mono text-[11px] text-fg-muted"
        >
          — Linus Torvalds, August 25, 1991 · comp.os.minix
        </footer>
      </blockquote>

      {/* Scroll-Driven Top-to-Bottom Vertical Timeline */}
      <div ref={timelineRef} className="relative ps-12 sm:ps-16">
        {/* Static Background Spine */}
        <div
          aria-hidden="true"
          className="absolute top-4 bottom-4 start-4 w-[2px] bg-hairline sm:start-5"
        />

        {/* Animated Scroll-Filled Progress Spine */}
        <div
          aria-hidden="true"
          style={{ height: `${fillPercent}%` }}
          className="absolute top-4 start-4 w-[2px] bg-fg transition-[height] duration-100 ease-out sm:start-5"
        />

        <div className="space-y-8">
          {CHAPTERS.map((chapter, idx) => {
            const isReached = idx <= reachedIndex;
            const isCurrent = idx === reachedIndex;
            const Icon = chapter.icon;

            return (
              <article
                key={chapter.year}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="relative"
              >
                {/* Icon Node Marker on the Spine */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 -start-[47px] flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 sm:-start-[59px] sm:h-9 sm:w-9",
                    isReached
                      ? "scale-105 border-fg bg-fg text-canvas"
                      : "border-hairline-strong bg-canvas text-fg-muted",
                    isCurrent && "ring-4 ring-fg/15"
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>

                {/* Chapter Card (Reveals & Sharpens as You Scroll) */}
                <div
                  className={cn(
                    "rounded-xl border p-5 transition-all duration-500 ease-out sm:p-6",
                    isReached
                      ? "translate-y-0 border-hairline-strong bg-surface opacity-100"
                      : "translate-y-3 border-hairline bg-canvas-alt/40 opacity-35"
                  )}
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      dir="ltr"
                      className={cn(
                        "rounded-[2px] px-2.5 py-0.5 font-mono text-xs font-bold transition-colors duration-300",
                        isReached
                          ? "bg-fg text-canvas"
                          : "border border-hairline bg-canvas text-fg-muted"
                      )}
                    >
                      {chapter.year}
                    </span>
                    <span className="text-xs font-medium text-fg-muted">
                      {chapter.subtitle}
                    </span>
                  </div>

                  <h3 className="text-base font-bold leading-[1.5] text-fg sm:text-lg">
                    {renderBidiText(chapter.titleFa)}
                  </h3>

                  <p className="mt-2.5 max-w-3xl text-sm leading-[1.95] text-fg-secondary">
                    {renderBidiText(chapter.bodyFa)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3 Quick Fun Facts Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        {FUN_FACTS.map((fact) => (
          <div
            key={fact.value}
            className="space-y-1.5 rounded-lg border border-hairline bg-canvas-alt/60 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-fg-muted">{fact.label}</span>
              <code
                dir="ltr"
                className="font-mono text-xs font-bold text-fg"
              >
                {fact.value}
              </code>
            </div>
            <p className="text-xs leading-[1.8] text-fg-secondary">
              {renderBidiText(fact.noteFa)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
