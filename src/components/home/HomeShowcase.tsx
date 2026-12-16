"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  ScanSearch,
  Search,
  Sliders,
  Terminal,
} from "lucide-react";
import type {
  CategoryDoc,
  CommandDoc,
  ScenarioDoc,
  TipDoc,
} from "@/types/schema";
import { CommandAnatomy } from "@/components/anatomy/CommandAnatomy";
import { HeroTerminalShowcase } from "@/components/home/HeroTerminalShowcase";
import { ToolsMarquee } from "@/components/home/ToolsMarquee";
import { SpotlightCard } from "@/components/home/SpotlightCard";
import { HomeFaqAccordion } from "@/components/home/HomeFaqAccordion";
import { LinuxStorySection } from "@/components/home/LinuxStorySection";
import { LinuxFilesystemExplorer } from "@/components/home/LinuxFilesystemExplorer";
import { PackageManagersGuide } from "@/components/tools/PackageManagersGuide";
import { TextShimmer } from "@/components/ui/text-shimmer";
import { Reveal } from "@/components/ui/Reveal";
import { cn, toFarsiDigits } from "@/lib/utils";

const BEGINNER_EXAMPLES = [
  {
    label: "دیدن فایل‌ها",
    cmd: "ls -la",
  },
  {
    label: "ساخت پوشه",
    cmd: "mkdir -p projects/web",
  },
  {
    label: "جستجو در فایل",
    cmd: `grep -n "ERROR" server.log`,
  },
] as const;

const STARTER_COMMAND_NAMES = [
  "pwd",
  "ls",
  "cd",
  "mkdir",
  "cat",
  "grep",
] as const;

const BINARY_MATRIX_ROWS = [
  "01001100 01101001 01101110 01110101 01111000 00100000 01000011 01001101 01000100",
  "10110010 00101101 01101100 01100001 00100000 01111100 00100000 01100111 01110010",
  "00110001 01010100 01100101 01110010 01101101 01101001 01101110 01100001 01101100",
  "01110011 01110101 01100100 01101111 00100000 01100011 01101000 01101101 01101111",
  "01100111 01110010 01100101 01110000 00100000 00101101 01110010 01101110 00100000",
  "01100110 01101001 01101110 01100100 00100000 00101110 00100000 00101101 01101110",
  "01100011 01100001 01110100 00100000 00101111 01100101 01110100 01100011 00101111",
  "01100001 01110111 01101011 00100000 01110011 01100101 01100100 00100000 01101010",
  "01110011 01110011 01101000 00100000 01110010 01110011 01111001 01101110 01100011",
  "01110100 01100001 01110010 00100000 00101101 01111000 01111010 01110110 01100110",
  "01100100 01100110 00100000 00101101 01101000 00100000 01100100 01110101 00100000",
  "01110000 01110011 00100000 01100001 01110101 01111000 00100000 01110100 01101111",
] as const;

export interface HomeShowcaseProps {
  categories: CategoryDoc[];
  commands: CommandDoc[];
  scenarios: ScenarioDoc[];
  featuredTip?: TipDoc;
}

export function HomeShowcase({
  categories,
  commands,
  scenarios,
}: HomeShowcaseProps) {
  const router = useRouter();
  const [selectedCmd, setSelectedCmd] = useState<string>(
    BEGINNER_EXAMPLES[0].cmd
  );

  const starterCommands = STARTER_COMMAND_NAMES.map((name) =>
    commands.find((c) => c.name === name)
  ).filter((c): c is CommandDoc => Boolean(c));

  const totalTopicCommands = categories.reduce(
    (acc, cat) =>
      acc + cat.sections.reduce((sAcc, sec) => sAcc + sec.items.length, 0),
    0
  );

  function handleTryInTerminal(cmd: string) {
    router.push(`/playground?cmd=${encodeURIComponent(cmd)}`);
  }

  return (
    <div className="w-full">
      {/* 1. Monochrome Black & White Binary-Matrix Hero + Live Linux CLI Showcase */}
      <section className="relative overflow-hidden border-b border-hairline bg-canvas pt-14 sm:pt-20">
        {/* Monochrome Binary 0/1 Side Matrix Backdrop */}
        <div
          aria-hidden="true"
          dir="ltr"
          className="pointer-events-none absolute inset-0 select-none overflow-hidden"
        >
          {/* Left Side Binary Texture */}
          <div
            style={{
              maskImage:
                "radial-gradient(ellipse 55% 65% at 10% 45%, black 15%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 55% 65% at 10% 45%, black 15%, transparent 78%)",
            }}
            className="absolute inset-y-0 left-0 hidden w-1/2 flex-col justify-center gap-3 px-6 font-mono text-[11px] leading-5 text-fg/[0.11] md:flex"
          >
            {BINARY_MATRIX_ROWS.map((row, idx) => (
              <div key={`l-${idx}`} className="whitespace-nowrap">
                {row}
              </div>
            ))}
          </div>

          {/* Right Side Binary Texture */}
          <div
            style={{
              maskImage:
                "radial-gradient(ellipse 55% 65% at 90% 45%, black 15%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 55% 65% at 90% 45%, black 15%, transparent 78%)",
            }}
            className="absolute inset-y-0 right-0 hidden w-1/2 flex-col items-end justify-center gap-3 px-6 font-mono text-[11px] leading-5 text-fg/[0.11] md:flex"
          >
            {BINARY_MATRIX_ROWS.map((row, idx) => (
              <div key={`r-${idx}`} className="whitespace-nowrap">
                {row}
              </div>
            ))}
          </div>

          {/* Monochrome Luminous Bottom Horizon Glow behind the Terminal Frame */}
          <div
            style={{
              background:
                "radial-gradient(ellipse 75% 48% at 50% 100%, color-mix(in srgb, var(--text-primary) 16%, transparent) 0%, transparent 72%)",
            }}
            className="absolute inset-x-0 bottom-0 h-[420px]"
          />
        </div>

        {/* Hero Copy (Right in RTL) + Tux Mascot (Left in RTL) */}
        <div className="relative z-10 mx-auto max-w-[1100px] px-4 sm:px-6">
          <div className="grid items-center gap-6 md:grid-cols-12 md:gap-8">
            <div className="order-2 space-y-6 text-start md:order-1 md:col-span-8">
              <div className="inline-flex items-center gap-2.5 text-xs text-fg-muted">
                <span
                  dir="ltr"
                  className="rounded-[2px] border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-fg"
                >
                  LINUXCMD
                </span>
                <span aria-hidden="true" className="text-hairline-strong">
                  /
                </span>
                <span>مرجع فارسی و ترمینال تعاملی لینوکس</span>
              </div>

              <h1 className="text-3xl font-black leading-[1.3] text-fg sm:text-4xl lg:text-[46px]">
                <span className="block">دستورات لینوکس را</span>
                <TextShimmer className="mt-1 block">
                  بفهمید، نه اینکه حفظ کنید.
                </TextShimmer>
              </h1>

              <p className="max-w-lg text-sm leading-[1.9] text-fg-secondary sm:text-[15px]">
                هر دستور را بخش‌به‌بخش به فارسی ساده کالبدشکافی کنید و همان
                لحظه، بدون نیاز به نصب، داخل ترمینال شبیه‌سازی‌شده مرورگر اجرا
                بگیرید.
              </p>

              {/* High-Contrast Monochrome Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/learn"
                  className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] bg-fg px-6 text-sm font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
                >
                  <span>شروع آموزش از صفر</span>
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                </Link>

                <Link
                  href="/playground"
                  className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] border border-hairline-strong bg-surface/80 px-5 text-sm font-medium text-fg backdrop-blur-xs transition-colors duration-150 hover:bg-raised"
                >
                  <Terminal
                    className="h-4 w-4 text-fg-muted"
                    strokeWidth={1.6}
                  />
                  <span>ورود به آزمایشگاه</span>
                </Link>
              </div>

              {/* Architectural 4-Column Interactive Stats Strip */}
              <div className="grid max-w-xl grid-cols-2 border-t border-s border-hairline bg-surface/60 backdrop-blur-xs sm:grid-cols-4">
                <Link
                  href="/basics"
                  className="group border-e border-b border-hairline px-4 py-3.5 transition-colors duration-150 hover:bg-raised"
                >
                  <div className="text-2xl font-black tabular-nums leading-none text-fg sm:text-[26px]">
                    {toFarsiDigits(categories.length)}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 group-hover:text-fg-secondary">
                    موضوع کامل
                  </div>
                </Link>

                <Link
                  href="/basics"
                  className="group border-e border-b border-hairline px-4 py-3.5 transition-colors duration-150 hover:bg-raised"
                >
                  <div className="text-2xl font-black tabular-nums leading-none text-fg sm:text-[26px]">
                    {toFarsiDigits(
                      totalTopicCommands.toLocaleString("en-US").replace(/,/g, "٬")
                    )}
                    +
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 group-hover:text-fg-secondary">
                    دستور کاربردی
                  </div>
                </Link>

                <Link
                  href="/commands"
                  className="group border-e border-b border-hairline px-4 py-3.5 transition-colors duration-150 hover:bg-raised"
                >
                  <div className="text-2xl font-black tabular-nums leading-none text-fg sm:text-[26px]">
                    {toFarsiDigits(commands.length)}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 group-hover:text-fg-secondary">
                    مرجع کامل
                  </div>
                </Link>

                <Link
                  href="/learn"
                  className="group border-e border-b border-hairline px-4 py-3.5 transition-colors duration-150 hover:bg-raised"
                >
                  <div className="text-2xl font-black tabular-nums leading-none text-fg sm:text-[26px]">
                    {toFarsiDigits(scenarios.length)}
                  </div>
                  <div className="mt-1.5 text-xs font-medium text-fg-muted transition-colors duration-150 group-hover:text-fg-secondary">
                    ماموریت عملی
                  </div>
                </Link>
              </div>
            </div>

            {/* Tux Mascot: above title on mobile, on the Left (RTL End) on desktop */}
            <div className="order-1 flex justify-center md:order-2 md:col-span-4 md:justify-end">
              <Image
                src="/images/tux-mascot.png"
                alt="پنگوئن لینوکس (Tux)"
                width={300}
                height={336}
                priority
                className="h-auto w-36 select-none object-contain sm:w-44 md:w-52 lg:w-60"
              />
            </div>
          </div>

          {/* Elevated Live Linux Command-Line Showcase Rising from Bottom */}
          <div className="mt-10 sm:mt-12">
            <HeroTerminalShowcase commands={commands} />
          </div>
        </div>
      </section>

      {/* Infinite Monochrome Linux Ecosystem Marquee */}
      <ToolsMarquee />

      {/* Main Content Sections Below Hero */}
      <div className="mx-auto max-w-[1100px] space-y-24 px-4 py-20 sm:px-6">
        {/* 2. Interactive Anatomy Preview */}
        <Reveal>
          <section className="mx-auto max-w-3xl space-y-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
              <h2 className="text-xl font-extrabold text-fg sm:text-2xl">
                ببینید یک دستور چطور کار می‌کند
              </h2>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
              >
                01 // ANATOMY
              </span>
            </div>

            <div className="inline-flex items-center gap-1 border border-hairline bg-canvas-alt p-1">
              {BEGINNER_EXAMPLES.map((ex) => {
                const active = selectedCmd === ex.cmd;
                return (
                  <button
                    key={ex.label}
                    type="button"
                    onClick={() => setSelectedCmd(ex.cmd)}
                    className={cn(
                      "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-3 text-xs transition-colors duration-150",
                      active
                        ? "bg-fg font-semibold text-canvas"
                        : "font-medium text-fg-secondary hover:text-fg"
                    )}
                  >
                    {ex.label}
                  </button>
                );
              })}
            </div>
          </div>

          <CommandAnatomy
            command={selectedCmd}
            commands={commands}
            onTryInTerminal={handleTryInTerminal}
          />
          </section>
        </Reveal>

        {/* 3. Where to Start — 3 Spacious Alternating Rows (Left -> Right -> Left) */}
        <Reveal>
          <section className="space-y-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
              <h2 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
                از کجا شروع کنم؟
              </h2>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
              >
                02 // PATHS
              </span>
            </div>
            <p className="text-sm leading-[1.85] text-fg-secondary">
              بسته به سطح و هدفتان یکی از این سه مسیر را انتخاب کنید
            </p>
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            {/* Row 1: Step-by-step Learning — Mobile: Image TOP, Desktop: Image LEFT */}
            <div className="grid items-center gap-8 py-14 md:grid-cols-12 md:gap-12">
              <div className="order-2 space-y-4 md:order-1 md:col-span-7">
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="block select-none font-mono text-5xl font-bold leading-none text-hairline-strong sm:text-6xl"
                >
                  01
                </span>
                <h3 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
                  یادگیری قدم‌به‌قدم
                </h3>
                <p className="max-w-lg text-[15px] leading-[1.95] text-fg-secondary">
                  اگر تازه‌کار هستید از اینجا شروع کنید. در قالب{" "}
                  {toFarsiDigits(scenarios.length)} ماموریت عملی و کوتاه،
                  دستورات را واقعاً در ترمینال تایپ می‌کنید و نتیجه را همان لحظه
                  می‌بینید.
                </p>
                <div className="pt-2">
                  <Link
                    href="/learn"
                    className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] bg-fg px-5 text-sm font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
                  >
                    <span>شروع اولین ماموریت</span>
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end">
                <Image
                  src="/images/tux-learning.png"
                  alt="یادگیری قدم‌به‌قدم لینوکس"
                  width={340}
                  height={340}
                  className="h-auto w-56 select-none object-contain sm:w-64"
                />
              </div>
            </div>

            {/* Row 2: Practical Topics — Image on RIGHT */}
            <div className="grid items-center gap-8 py-14 md:grid-cols-12 md:gap-12">
              <div className="flex justify-center md:order-1 md:col-span-5 md:justify-start">
                <Image
                  src="/images/tux-topics.png"
                  alt="موضوعات کاربردی لینوکس"
                  width={340}
                  height={340}
                  className="h-auto w-56 select-none object-contain sm:w-64"
                />
              </div>

              <div className="space-y-4 md:order-2 md:col-span-7">
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="block select-none font-mono text-5xl font-bold leading-none text-hairline-strong sm:text-6xl"
                >
                  02
                </span>
                <h3 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
                  موضوعات کاربردی
                </h3>
                <p className="max-w-lg text-[15px] leading-[1.95] text-fg-secondary">
                  {toFarsiDigits(categories.length)} دسته‌بندی منظم از مدیریت
                  فایل‌ها و جستجو تا مجوزها و کنترل سیستم. هر زمان دنبال راه‌حل
                  سریع یک کار مشخص هستید، اینجا بهترین مرجع شماست.
                </p>
                <div className="pt-2">
                  <Link
                    href="/basics"
                    className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] border border-hairline-strong bg-surface px-5 text-sm font-medium text-fg transition-colors duration-150 hover:bg-raised"
                  >
                    <span>مرور موضوعات</span>
                    <ArrowLeft
                      className="h-4 w-4 text-fg-muted"
                      strokeWidth={1.6}
                    />
                  </Link>
                </div>
              </div>
            </div>

            {/* Row 3: Command Dictionary — Mobile: Image TOP, Desktop: Image LEFT */}
            <div className="grid items-center gap-8 py-14 md:grid-cols-12 md:gap-12">
              <div className="order-2 space-y-4 md:order-1 md:col-span-7">
                <span
                  dir="ltr"
                  aria-hidden="true"
                  className="block select-none font-mono text-5xl font-bold leading-none text-hairline-strong sm:text-6xl"
                >
                  03
                </span>
                <h3 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
                  فرهنگ دستورات
                </h3>
                <p className="max-w-lg text-[15px] leading-[1.95] text-fg-secondary">
                  توضیح ساده و بدون پیچیدگی برای{" "}
                  {toFarsiDigits(commands.length)} دستور کلیدی لینوکس به همراه
                  پرکاربردترین فلگ‌ها، مثال‌های واقعی و هشدارهای ایمنی.
                </p>
                <div className="pt-2">
                  <Link
                    href="/commands"
                    className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] border border-hairline-strong bg-surface px-5 text-sm font-medium text-fg transition-colors duration-150 hover:bg-raised"
                  >
                    <span>مشاهده لیست دستورات</span>
                    <ArrowLeft
                      className="h-4 w-4 text-fg-muted"
                      strokeWidth={1.6}
                    />
                  </Link>
                </div>
              </div>

              <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end">
                <Image
                  src="/images/tux-commands.png"
                  alt="فرهنگ دستورات لینوکس"
                  width={340}
                  height={340}
                  className="h-auto w-56 select-none object-contain sm:w-64"
                />
              </div>
            </div>
          </div>
          </section>
        </Reveal>

        {/* 4. Minimal Starter Commands List (Persian Right, Command Left) */}
        <Reveal>
          <section className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
            <h2 className="text-2xl font-extrabold text-fg">
              دستورات پایه برای شروع
            </h2>

            <div className="flex items-center gap-4">
              <span
                dir="ltr"
                className="font-mono text-[11px] font-medium text-fg-muted"
              >
                03 // ESSENTIALS
              </span>
              <Link
                href="/commands"
                className="inline-flex items-center gap-1 text-xs font-medium text-fg-secondary transition-colors duration-150 hover:text-fg"
              >
                <span>همه دستورات</span>
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>

          <div className="divide-y divide-hairline overflow-hidden border border-hairline bg-surface">
            {starterCommands.map((cmd) => (
              <Link
                key={cmd.name}
                href={`/commands/${cmd.name}`}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-150 hover:bg-canvas-alt"
              >
                <span className="min-w-0 flex-1 truncate text-start text-sm font-medium text-fg">
                  {cmd.tldrFa}
                </span>

                <div className="flex shrink-0 items-center gap-3">
                  <code
                    dir="ltr"
                    style={{ unicodeBidi: "isolate" }}
                    className="rounded-md border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs font-semibold text-fg"
                  >
                    <span
                      aria-hidden="true"
                      className="me-1.5 select-none font-normal text-fg-muted"
                    >
                      $
                    </span>
                    {cmd.name}
                  </code>
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-fg-muted transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:text-fg"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            ))}
          </div>
          </section>
        </Reveal>

        {/* 4. Interactive Linux Root Filesystem Explorer (/) */}
        <Reveal>
          <LinuxFilesystemExplorer />
        </Reveal>

        {/* 5. Origin Story of Linux */}
        <LinuxStorySection />

        {/* 6. Interactive Package Managers Guide */}
        <Reveal>
          <section className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
              <h2 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
                آشنایی با پکیج‌منیجرهای مختلف لینوکس
              </h2>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
              >
                06 // PACKAGE MANAGERS
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
              هر توزیع لینوکس برای نصب و به‌روزرسانی برنامه‌ها مدیر بسته خودش را
              دارد. توزیع یا مدیر بسته را انتخاب کنید تا دستورات معادلش را
              ببینید:
            </p>
          </div>

          <PackageManagersGuide compact />
          </section>
        </Reveal>

        {/* 7. Bento Grid of Interactive SpotlightCards */}
        <Reveal>
          <section className="space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
            <h2 className="text-2xl font-extrabold text-fg sm:text-3xl">
              همه‌چیز برای تسلط بر خط فرمان
            </h2>
            <span
              dir="ltr"
              className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
            >
              07 // CAPABILITIES
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-12">
            <SpotlightCard className="flex flex-col justify-between gap-6 md:col-span-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-[2px] bg-fg text-canvas">
                <ScanSearch className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-fg">
                  کالبدشکافی بصری دستورات
                </h3>
                <p className="max-w-lg text-sm leading-[1.85] text-fg-secondary">
                  هر دستور پیچیده حتی با فلگ‌های ترکیبی مثل{" "}
                  <code dir="ltr" className="font-mono text-fg">
                    -tulnp
                  </code>{" "}
                  یا پایپ‌های چندمرحله‌ای به‌صورت خودکار تفکیک شده و هر بخش به
                  فارسی روان توضیح داده می‌شود.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between gap-6 md:col-span-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-fg text-canvas">
                <Terminal className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-fg">
                  ترمینال ۳۰ دستوره در مرورگر
                </h3>
                <p className="text-sm leading-[1.85] text-fg-secondary">
                  فایل‌سیستم مجازی با ۳ محیط آماده، تکمیل خودکار با{" "}
                  <code dir="ltr" className="font-mono text-fg">
                    Tab
                  </code>{" "}
                  و راهنمای فارسی داخل خود ترمینال.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between gap-6 md:col-span-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-fg text-canvas">
                <Sliders className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-fg">
                  ابزارهای تعاملی chmod و crontab
                </h3>
                <p className="text-sm leading-[1.85] text-fg-secondary">
                  محاسبه آنی مجوز فایل‌ها و ترجمه فارسی زمان‌بندی کرون بدون نیاز
                  به حفظ کردن اعداد و ستاره‌ها.
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="flex flex-col justify-between gap-6 md:col-span-7">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-fg text-canvas">
                  <BookOpen className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <span
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 rounded-[2px] border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-[11px] text-fg-muted"
                >
                  <Search className="h-3 w-3" strokeWidth={1.75} />
                  ⌘K
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-fg">
                  جستجوی آنی دوزبانه و بدون نیاز به سرور
                </h3>
                <p className="max-w-lg text-sm leading-[1.85] text-fg-secondary">
                  با میانبر{" "}
                  <code dir="ltr" className="font-mono text-fg">
                    ⌘K
                  </code>{" "}
                  در لحظه بین تمام ۳۰ موضوع، ۷۰ دستور مرجع و نکات ترمینال به
                  فارسی یا انگلیسی جستجو کنید و پیشرفتتان را در مرورگر ذخیره
                  نگه دارید.
                </p>
              </div>
            </SpotlightCard>
          </div>
          </section>
        </Reveal>

        {/* 8. FAQ Accordion */}
        <Reveal>
          <section className="mx-auto max-w-3xl space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
            <h2 className="text-2xl font-extrabold text-fg sm:text-3xl">
              سوالات متداول
            </h2>
            <span
              dir="ltr"
              className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
            >
              08 // FAQ
            </span>
          </div>

          <HomeFaqAccordion />
          </section>
        </Reveal>
      </div>

      {/* 9. Full-Bleed Final CTA Flush with Footer (Grid Fades Upward, Zero Box) */}
      <section className="relative w-full overflow-hidden pt-20 pb-24 text-center sm:pt-24 sm:pb-28">
        {/* Bottom-Anchored Architectural Grid Fading Smoothly Upward */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--border-strong) 1px, transparent 1px), linear-gradient(to bottom, var(--border-strong) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
            backgroundPosition: "bottom center",
            maskImage:
              "linear-gradient(to top, black 0%, rgba(0, 0, 0, 0.7) 42%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to top, black 0%, rgba(0, 0, 0, 0.7) 42%, transparent 100%)",
          }}
          className="pointer-events-none absolute inset-0 opacity-55"
        />

        {/* Subtle Bottom Horizon Glow Touching the Footer */}
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 100%, color-mix(in srgb, var(--text-primary) 10%, transparent) 0%, transparent 72%)",
          }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        />

        <div className="relative z-10 mx-auto max-w-xl space-y-5 px-4 sm:px-6">
          <h2 className="text-2xl font-black leading-[1.35] text-fg sm:text-4xl">
            آماده تسلط بر ترمینال لینوکس هستید؟
          </h2>
          <p className="text-sm leading-[1.9] text-fg-secondary sm:text-base">
            بدون نیاز به ثبت‌نام و نصب، همین الان اولین ماموریت را شروع کنید یا
            در آزمایشگاه تمرین کنید.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/learn"
              className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] bg-fg px-6 text-sm font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              <span>شروع اولین ماموریت</span>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/playground"
              className="focus-ring-geist inline-flex h-10 items-center gap-2 rounded-[2px] border border-hairline-strong bg-canvas/85 px-5 text-sm font-medium text-fg backdrop-blur-xs transition-colors duration-150 hover:bg-raised"
            >
              <Terminal className="h-4 w-4 text-fg-muted" strokeWidth={1.6} />
              <span>باز کردن آزمایشگاه</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
