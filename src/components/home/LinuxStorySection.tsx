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
    id: "era-1983",
    year: "1983",
    tag: "GNU · gcc · bash",
    icon: Code2,
    subtitle: "ریشه‌های آزادی نرم‌افزار",
    titleFa: "رویای ریچارد استالمن و پروژه GNU",
    bodyFa:
      "در دهه ۸۰ میلادی سیستم‌عامل Unix بسیار قدرتمند اما گران و انحصاری بود. ریچارد استالمن پروژه GNU (مخفف GNU's Not Unix) را با هدف ساخت یک سیستم‌عامل کاملاً آزاد آغاز کرد و ابزارهای حیاتی مثل کامپایلر gcc، شل bash و دستورات پایه‌ای مثل grep و ls را ساخت؛ اما یک قطعه مهم هنوز کامل نشده بود: هسته یا کرنل (Kernel).",
  },
  {
    id: "era-1991",
    year: "1991",
    tag: "v0.01 · 10,000 LOC",
    icon: Mail,
    subtitle: "جرقه‌ای در هلسینکی",
    titleFa: "ایمیل دانشجویی لینوس توروالدز و نام Linux",
    bodyFa:
      "لینوس توروالدز، دانشجوی ۲۱ ساله دانشگاه هلسینکی فنلاند، برای یادگیری معماری پردازنده جدید Intel 386 شروع به نوشتن یک برنامه ترمینال ساده کرد که خیلی زود به یک کرنل واقعی تبدیل شد. او ابتدا نام پروژه را Freax گذاشت، اما مدیر سرور دانشگاه (آری لمکه) هنگام انتشار نسخه 0.01 با حدود ۱۰٬۰۰۰ خط کد، نام پوشه را Linux گذاشت و این نام برای همیشه ماندگار شد.",
  },
  {
    id: "era-1992",
    year: "1992",
    tag: "GNU GPL v2 · Open Source",
    icon: Globe,
    subtitle: "مدل توسعه متن‌باز",
    titleFa: "انتشار با مجوز GPL و همکاری جهانی",
    bodyFa:
      "لینوس در سال ۱۹۹۲ تصمیم سرنوشت‌سازی گرفت و کرنل لینوکس را تحت مجوز GNU GPL v2 منتشر کرد. این تصمیم باعث شد کرنل لینوکس با ابزارهای آماده پروژه GNU ترکیب شود و سیستم‌عامل کامل GNU/Linux متولد گردد. از آن پس هزاران برنامه‌نویس از سراسر جهان بدون نیاز به حضور در یک شرکت، کدهایشان را از طریق اینترنت برای بهبود آن می‌فرستادند.",
  },
  {
    id: "era-1996",
    year: "1993–96",
    tag: "Debian · Red Hat · Tux",
    icon: Package,
    subtitle: "توزیع‌ها و نماد پنگوئن",
    titleFa: "تولد توزیع‌های مدرن و پنگوئن تاکس (Tux)",
    bodyFa:
      "برای اینکه کاربران عادی مجبور نباشند کرنل و برنامه‌ها را دستی کامپایل کنند، اولین توزیع‌ها مثل Slackware، Debian و Red Hat شکل گرفتند. در سال ۱۹۹۶ نیز پس از آنکه یک پنگوئن کوچک در باغ‌وحشی در استرالیا انگشت لینوس را گاز گرفت، لری اوینگ نماد دوست‌داشتنی پنگوئن نشسته (Tux) را به عنوان چهره رسمی لینوکس طراحی کرد.",
  },
  {
    id: "era-2005",
    year: "2005–08",
    tag: "Git · Android · Cloud",
    icon: GitBranch,
    subtitle: "تغییر دنیای نرم‌افزار",
    titleFa: "تولد Git برای کرنل و انفجار Android",
    bodyFa:
      "توسعه کرنل لینوکس آن‌قدر بزرگ شد که ابزارهای قدیمی دیگر جوابگوی هزاران برنامه‌نویس نبودند؛ به همین دلیل لینوس در سال ۲۰۰۵ سیستم کنترل نسخه Git را در کمتر از دو هفته نوشت که امروز کل دنیای برنامه‌نویسی روی آن می‌چرخد. سه سال بعد نیز گوگل سیستم‌عامل Android را بر پایه کرنل لینوکس معرفی کرد و لینوکس را به جیب میلیاردها نفر برد.",
  },
  {
    id: "era-now",
    year: "امروز",
    tag: "30M+ LOC · AI · Mars",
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

      const triggerY = window.innerHeight * 0.62;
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

  function jumpToChapter(idx: number) {
    const el = itemRefs.current[idx];
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <section className="space-y-12">
      {/* Editorial Section Header + Interactive Era Jump Bar */}
      <div className="space-y-6">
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
          </div>

          <span className="rounded-[2px] border border-hairline bg-canvas-alt px-3 py-1 text-xs tabular-nums text-fg-muted">
            فصل {toFarsiDigits(reachedIndex + 1)} از{" "}
            {toFarsiDigits(CHAPTERS.length)}
          </span>
        </div>

        {/* Clickable Year Navigation Strip */}
        <div className="flex flex-wrap items-center gap-1.5 border-y border-hairline py-3">
          {CHAPTERS.map((ch, idx) => {
            const isActive = idx === reachedIndex;
            const isPassed = idx < reachedIndex;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToChapter(idx)}
                dir="ltr"
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-2.5 font-mono text-xs transition-colors duration-150",
                  isActive
                    ? "bg-fg font-bold text-canvas"
                    : isPassed
                      ? "bg-raised text-fg"
                      : "text-fg-muted hover:bg-canvas-alt hover:text-fg"
                )}
              >
                {ch.year}
              </button>
            );
          })}
        </div>

        {/* Original 1991 Quote + Persian Translation */}
        <blockquote className="relative overflow-hidden rounded-xl border border-hairline bg-canvas-alt p-5 sm:p-6">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 start-0 w-[3px] bg-fg"
          />
          <p
            dir="ltr"
            className="font-mono text-xs leading-6 text-fg sm:text-[13px]"
          >
            &ldquo;Hello everybody out there using minix — I&apos;m doing a
            (free) operating system (just a hobby, won&apos;t be big and
            professional like gnu) for 386(486) AT clones.&rdquo;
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
      </div>

      {/* Alternating Center-Axis Editorial Timeline (Desktop) / Left-Spine (Mobile) */}
      <div ref={timelineRef} className="relative py-4">
        {/* Static Background Spine */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 start-5 w-[2px] bg-hairline md:inset-x-0 md:mx-auto"
        />

        {/* Animated Scroll-Filled Luminous Beam */}
        <div
          aria-hidden="true"
          style={{ height: `${fillPercent}%` }}
          className="absolute top-0 start-5 w-[2px] bg-fg transition-[height] duration-100 ease-out md:inset-x-0 md:mx-auto"
        >
          {/* Glowing Leading Tip */}
          <span className="absolute -bottom-1.5 -start-[5px] h-3 w-3 rounded-full bg-fg shadow-[0_0_16px_4px_color-mix(in_srgb,var(--text-primary)_45%,transparent)]" />
        </div>

        <div className="space-y-16 md:space-y-24">
          {CHAPTERS.map((chapter, idx) => {
            const isReached = idx <= reachedIndex;
            const isCurrent = idx === reachedIndex;
            const Icon = chapter.icon;
            const isEven = idx % 2 === 0;

            return (
              <article
                key={chapter.id}
                id={chapter.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                className="relative grid items-center gap-6 ps-14 md:grid-cols-2 md:gap-16 md:ps-0"
              >
                {/* Sculptural Center Icon Medallion */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1 start-0 z-10 flex h-10 w-10 items-center justify-center rounded-xl border-2 transition-all duration-300 md:inset-x-0 md:top-1/2 md:mx-auto md:h-12 md:w-12 md:-translate-y-1/2",
                    isReached
                      ? "scale-105 border-fg bg-fg text-canvas shadow-[0_0_24px_rgba(0,0,0,0.2)]"
                      : "border-hairline-strong bg-canvas text-fg-muted",
                    isCurrent && "ring-4 ring-fg/15"
                  )}
                >
                  <Icon className="h-4 w-4 md:h-5 md:w-5" strokeWidth={1.85} />
                </div>

                {/* Display Year & Technical Tag Side */}
                <div
                  className={cn(
                    "space-y-2 transition-all duration-500 ease-out",
                    isEven
                      ? "md:order-1 md:pe-6 md:text-end"
                      : "md:order-2 md:ps-6 md:text-start",
                    isReached
                      ? "translate-y-0 opacity-100"
                      : "translate-y-3 opacity-30"
                  )}
                >
                  <div
                    dir="ltr"
                    className={cn(
                      "font-mono text-4xl font-black leading-none tracking-tight transition-colors duration-300 sm:text-5xl lg:text-6xl",
                      isReached ? "text-fg" : "text-fg-muted"
                    )}
                  >
                    {chapter.year}
                  </div>
                  <div className="text-xs font-semibold text-fg-secondary">
                    {chapter.subtitle}
                  </div>
                  <div
                    dir="ltr"
                    className="inline-block rounded-[2px] border border-hairline bg-canvas-alt px-2.5 py-0.5 font-mono text-[11px] text-fg-muted"
                  >
                    {chapter.tag}
                  </div>
                </div>

                {/* Story Narrative Side */}
                <div
                  className={cn(
                    "relative space-y-3 rounded-xl border p-6 transition-all duration-500 ease-out",
                    isEven ? "md:order-2 md:ms-6" : "md:order-1 md:me-6",
                    isReached
                      ? "translate-y-0 border-hairline-strong bg-surface opacity-100"
                      : "translate-y-4 border-hairline bg-canvas-alt/30 opacity-30"
                  )}
                >
                  <h3 className="text-base font-bold leading-[1.55] text-fg sm:text-lg">
                    {renderBidiText(chapter.titleFa)}
                  </h3>
                  <p className="text-sm leading-[1.95] text-fg-secondary">
                    {renderBidiText(chapter.bodyFa)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3 Quick Fun Facts Strip */}
      <div className="grid gap-3 border-t border-hairline pt-8 sm:grid-cols-3">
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
