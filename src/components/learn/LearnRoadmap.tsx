"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, Check, Clock, LocateFixed } from "lucide-react";
import type { Difficulty, ScenarioDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import {
  DISTRO_COLORS,
  DistroLogo,
  type DistroId,
} from "@/components/learn/DistroLogos";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface RoadmapStageDef {
  id: string;
  phase: string;
  distro: DistroId;
  distroName: string;
  distroNoteFa: string;
  titleFa: string;
  subtitleFa: string;
  difficulty: Difficulty;
  scenarioIds: string[];
}

export const ROADMAP_STAGES: RoadmapStageDef[] = [
  {
    id: "stage-01-navigation",
    phase: "01",
    distro: "mint",
    distroName: "Linux Mint",
    distroNoteFa: "شروع بسیار ساده",
    titleFa: "قدم‌های اول و ناوبری ترمینال",
    subtitleFa: "شناخت محیط خط فرمان، حرکت بین پوشه‌ها، فایل‌های مخفی و راهنماها",
    difficulty: "beginner",
    scenarioIds: [
      "01-navigation-basics",
      "07-first-files-touch",
      "08-hidden-files-explorer",
      "09-who-am-i-system",
      "12-visualizing-tree",
      "17-getting-help-man",
    ],
  },
  {
    id: "stage-02-files",
    phase: "02",
    distro: "ubuntu",
    distroName: "Ubuntu",
    distroNoteFa: "کاربرپسند و روزمره",
    titleFa: "مدیریت فایل‌ها و خواندن محتوا",
    subtitleFa: "ساخت، کپی، جابه‌جایی، تغییر نام، خواندن و شمارش فایل‌ها",
    difficulty: "beginner",
    scenarioIds: [
      "02-file-detective",
      "03-file-management",
      "10-reading-top-and-bottom",
      "11-counting-words-and-lines",
      "13-safe-renaming-moving",
      "14-copying-folders-safely",
    ],
  },
  {
    id: "stage-03-shell-basics",
    phase: "03",
    distro: "fedora",
    distroName: "Fedora",
    distroNoteFa: "مدرن و توسعه‌دهنده‌پسند",
    titleFa: "مهارت‌های شل، متغیرها و زنجیره‌سازی",
    subtitleFa: "پاک‌سازی ایمن، نوشتن خروجی، متغیرهای محیطی، تاریخچه و &&",
    difficulty: "beginner",
    scenarioIds: [
      "15-cleaning-temp-files",
      "16-writing-notes-echo",
      "18-env-and-variables",
      "29-command-chaining-and",
      "30-history-and-aliases",
    ],
  },
  {
    id: "stage-04-text-processing",
    phase: "04",
    distro: "debian",
    distroName: "Debian",
    distroNoteFa: "پایدار و استاندارد سرور",
    titleFa: "پردازش متن، پایپ و فیلترهای حرفه‌ای",
    subtitleFa: "ترکیب دستورات با | و کار با grep، sort، uniq، cut، tr و sed",
    difficulty: "intermediate",
    scenarioIds: [
      "06-pipes-and-redirection",
      "19-sorting-data-lists",
      "20-removing-duplicates-uniq",
      "21-slicing-columns-cut",
      "22-character-transform-tr",
      "23-search-replace-sed",
      "24-grep-case-and-invert",
    ],
  },
  {
    id: "stage-05-admin-monitoring",
    phase: "05",
    distro: "opensuse",
    distroName: "openSUSE",
    distroNoteFa: "قدرتمند در مدیریت سیستم",
    titleFa: "جستجو، مجوزها و پایش سلامت سرور",
    subtitleFa: "شکار فایل با find، مجوزهای عددی chmod، فضای دیسک، رم و پردازش‌ها",
    difficulty: "intermediate",
    scenarioIds: [
      "04-permissions-rescue",
      "05-log-hunter",
      "25-find-by-type-and-name",
      "26-disk-usage-inspector",
      "27-system-health-check",
      "28-chmod-numeric-mastery",
    ],
  },
  {
    id: "stage-06-real-projects",
    phase: "06",
    distro: "alpine",
    distroName: "Alpine Linux",
    distroNoteFa: "سبک و مخصوص کانتینر",
    titleFa: "سناریوهای واقعی پروژه و وب‌سرور",
    subtitleFa: "گزارش CSV، اصلاح .env، اسکلت پروژه، لاگ Nginx و بکاپ‌گیری",
    difficulty: "intermediate",
    scenarioIds: [
      "31-csv-sales-report",
      "32-config-env-sanitizer",
      "33-nested-project-scaffold",
      "34-nginx-access-basics",
      "35-backup-and-verify",
    ],
  },
  {
    id: "stage-07-security-pipelines",
    phase: "07",
    distro: "arch",
    distroName: "Arch Linux",
    distroNoteFa: "کنترل کامل و تخصصی",
    titleFa: "تحلیل داده، امنیت و واکنش به بحران",
    subtitleFa: "پایپ‌های چندمرحله‌ای، ممیزی کلید SSH، خطای ۵۰۰ و کشف نشت رمز",
    difficulty: "advanced",
    scenarioIds: [
      "36-top-error-ips",
      "37-log-level-summary",
      "38-data-cleaning-pipeline",
      "39-security-audit-permissions",
      "40-deploy-script-preparation",
      "41-incident-500-triage",
      "42-secret-leak-hunter",
      "43-user-database-extract",
    ],
  },
  {
    id: "stage-08-sre-mastery",
    phase: "08",
    distro: "gentoo",
    distroName: "Gentoo",
    distroNoteFa: "نهایت تسلط و پیچیدگی",
    titleFa: "مهندسی SRE و آزمون نهایی تسلط",
    subtitleFa: "بهینه‌سازی دیسک، تحلیل تاخیر API، پایپ‌لاین ETL و جرم‌شناسی سرور",
    difficulty: "advanced",
    scenarioIds: [
      "44-disk-bloat-cleanup",
      "45-api-latency-analysis",
      "46-batch-config-migration",
      "47-devops-release-checklist",
      "48-text-etl-pipeline",
      "49-server-forensics-report",
      "50-final-linux-mastery",
    ],
  },
];

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: "مبتدی",
  intermediate: "متوسط",
  advanced: "پیشرفته",
};

export interface LearnRoadmapProps {
  scenarios: ScenarioDoc[];
  completedScenarios: string[];
  completedSteps: Record<string, number[]>;
  lastVisitedScenarioId: string | null;
  mounted: boolean;
}

export function LearnRoadmap({
  scenarios,
  completedScenarios,
  completedSteps,
  lastVisitedScenarioId,
  mounted,
}: LearnRoadmapProps) {
  const autoScrolledRef = useRef(false);

  const byId = new Map<string, ScenarioDoc>();
  for (const s of scenarios) {
    byId.set(s.id, s);
  }

  // Build ordered stages from visible scenarios; append any uncategorized scenarios safely
  const assignedIds = new Set<string>();
  const populatedStages = ROADMAP_STAGES.map((stage) => {
    const items = stage.scenarioIds
      .map((id) => {
        const doc = byId.get(id);
        if (doc) assignedIds.add(id);
        return doc;
      })
      .filter((doc): doc is ScenarioDoc => Boolean(doc));

    return { stage, items };
  }).filter((entry) => entry.items.length > 0);

  const unassigned = scenarios.filter((s) => !assignedIds.has(s.id));
  if (unassigned.length > 0) {
    populatedStages.push({
      stage: {
        id: "stage-extra",
        phase: "09",
        distro: "gentoo",
        distroName: "Linux",
        distroNoteFa: "تکمیلی",
        titleFa: "ماموریت‌های تکمیلی",
        subtitleFa: "تمرین‌های بیشتر برای تثبیت مهارت‌ها",
        difficulty: "intermediate",
        scenarioIds: unassigned.map((s) => s.id),
      },
      items: unassigned,
    });
  }

  // Flatten in roadmap order
  const orderedFlat = populatedStages.flatMap((entry) => entry.items);
  const globalOrderMap = new Map<string, number>();
  orderedFlat.forEach((s, i) => globalOrderMap.set(s.id, i + 1));

  // Determine exact resume point when user returns to roadmap
  let resumeScenario: ScenarioDoc | undefined = orderedFlat[0];
  let isResumingInProgress = false;

  if (mounted && orderedFlat.length > 0) {
    const lastIdx = lastVisitedScenarioId
      ? orderedFlat.findIndex((s) => s.id === lastVisitedScenarioId)
      : -1;

    if (
      lastIdx >= 0 &&
      !completedScenarios.includes(orderedFlat[lastIdx]!.id)
    ) {
      resumeScenario = orderedFlat[lastIdx];
      isResumingInProgress = true;
    } else if (lastIdx >= 0) {
      const nextAfterLast = orderedFlat
        .slice(lastIdx + 1)
        .find((s) => !completedScenarios.includes(s.id));
      resumeScenario =
        nextAfterLast ??
        orderedFlat.find((s) => !completedScenarios.includes(s.id)) ??
        orderedFlat[lastIdx];
    } else {
      resumeScenario =
        orderedFlat.find((s) => !completedScenarios.includes(s.id)) ??
        orderedFlat[0];
    }
  }

  const resumeStage = populatedStages.find(({ items }) =>
    items.some((s) => s.id === resumeScenario?.id)
  )?.stage;
  const resumeColor = resumeStage
    ? DISTRO_COLORS[resumeStage.distro]
    : DISTRO_COLORS.mint;

  const hasSavedPosition =
    mounted &&
    Boolean(lastVisitedScenarioId || completedScenarios.length > 0);

  function scrollToResumeNode() {
    if (!resumeScenario) return;
    const el = document.getElementById(`mission-${resumeScenario.id}`);
    if (!el) return;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "center",
    });
  }

  // Automatically scroll back to where the user left off when returning to /learn
  useEffect(() => {
    if (!mounted || autoScrolledRef.current || !resumeScenario) return;
    if (!lastVisitedScenarioId && completedScenarios.length === 0) return;

    autoScrolledRef.current = true;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`mission-${resumeScenario.id}`);
      if (!el) return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "center",
      });
    }, 180);

    return () => window.clearTimeout(timer);
  }, [mounted, resumeScenario, lastVisitedScenarioId, completedScenarios.length]);

  const resumeOrder = resumeScenario
    ? globalOrderMap.get(resumeScenario.id) ?? 1
    : 1;

  return (
    <div className="space-y-6">
      {/* Compact Resume Bar — only shown when user has saved progress / visited a mission */}
      {hasSavedPosition && resumeScenario && (
        <div
          style={{
            borderColor: `color-mix(in srgb, ${resumeColor} 45%, var(--color-hairline))`,
            borderInlineStartWidth: "3px",
            borderInlineStartColor: resumeColor,
          }}
          className="flex flex-wrap items-center justify-between gap-3 border bg-surface px-4 py-3"
        >
          <div className="flex items-center gap-2.5 text-start text-xs sm:text-sm">
            {resumeStage && (
              <DistroLogo
                distro={resumeStage.distro}
                style={{ color: resumeColor }}
                className="h-4 w-4 shrink-0"
              />
            )}
            <span className="text-fg-muted">
              {isResumingInProgress ? "ادامه از" : "مرحله بعدی"} (
              {toFarsiDigits(resumeOrder)}/{toFarsiDigits(orderedFlat.length)}):
            </span>
            <span className="font-bold text-fg">
              {renderBidiText(resumeScenario.titleFa)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scrollToResumeNode}
              className="focus-ring-geist inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border border-hairline bg-canvas-alt px-2.5 text-xs text-fg-secondary transition-colors duration-150 hover:border-fg hover:text-fg"
            >
              <LocateFixed className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>نمایش</span>
            </button>
            <Link
              href={`/learn/${resumeScenario.id}`}
              style={{ backgroundColor: resumeColor }}
              className="focus-ring-geist inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[2px] px-3.5 text-xs font-bold text-white transition-opacity duration-150 hover:opacity-90"
            >
              <span>ادامه</span>
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
          </div>
        </div>
      )}

      {/* Compact Distro Progression Pills (Simplest -> Most Complex) */}
      <nav
        aria-label="مسیر توزیع‌های لینوکس از ساده تا پیشرفته"
        className="flex flex-wrap items-center gap-1.5"
      >
        {populatedStages.map(({ stage, items }) => {
          const color = DISTRO_COLORS[stage.distro];
          const stageDone = mounted
            ? items.filter((s) => completedScenarios.includes(s.id)).length
            : 0;
          const allDone = stageDone === items.length && items.length > 0;
          const containsResume =
            hasSavedPosition &&
            items.some((s) => s.id === resumeScenario?.id);

          return (
            <a
              key={stage.id}
              href={`#${stage.id}`}
              style={
                allDone
                  ? {
                      backgroundColor: color,
                      borderColor: color,
                      color: "#ffffff",
                    }
                  : containsResume
                    ? {
                        borderColor: color,
                        backgroundColor: `color-mix(in srgb, ${color} 12%, var(--color-surface))`,
                      }
                    : {
                        borderInlineStartWidth: "2px",
                        borderInlineStartColor: color,
                      }
              }
              className={cn(
                "focus-ring-geist inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 text-[11px] transition-colors duration-150",
                allDone
                  ? "font-semibold"
                  : containsResume
                    ? "font-semibold text-fg"
                    : "border-hairline bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              <DistroLogo
                distro={stage.distro}
                style={{ color: allDone ? "#ffffff" : color }}
                className="h-3.5 w-3.5 shrink-0"
              />
              <span dir="ltr" className="font-mono text-[11px] font-medium">
                {stage.distroName}
              </span>
            </a>
          );
        })}
      </nav>

      {/* Vertical Roadmap Spine (roadmap.sh inspired) */}
      <div className="relative space-y-12 pb-6">
        {/* Continuous vertical backbone line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 bottom-8 start-4 w-px bg-hairline md:start-1/2 md:translate-x-1/2"
        />

        {populatedStages.map(({ stage, items }, stageIdx) => {
          const color = DISTRO_COLORS[stage.distro];
          const stageDone = mounted
            ? items.filter((s) => completedScenarios.includes(s.id)).length
            : 0;
          const stagePercent =
            items.length > 0 ? Math.round((stageDone / items.length) * 100) : 0;
          const isStageComplete = stageDone === items.length && items.length > 0;

          const stageStyle = {
            "--distro": color,
          } as CSSProperties;

          return (
            <section
              key={stage.id}
              id={stage.id}
              style={stageStyle}
              className="relative scroll-mt-24 space-y-6"
            >
              {/* Colored vertical spine overlay for this distro's section */}
              <div
                aria-hidden="true"
                style={{
                  backgroundColor: `color-mix(in srgb, ${color} 45%, transparent)`,
                }}
                className="pointer-events-none absolute top-16 bottom-6 start-4 w-[2px] md:start-1/2 md:translate-x-1/2"
              />

              {/* Phase Hub Node with Linux Distro Logo & Color */}
              <div className="relative z-10 flex md:justify-center">
                <div
                  style={{
                    borderColor: isStageComplete
                      ? color
                      : `color-mix(in srgb, ${color} 45%, var(--color-hairline))`,
                    borderTopWidth: "3px",
                    borderTopColor: color,
                  }}
                  className="w-full border bg-canvas p-5 transition-colors md:max-w-xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 text-start">
                      <div
                        title={stage.distroName}
                        style={
                          isStageComplete
                            ? {
                                backgroundColor: color,
                                borderColor: color,
                                color: "#ffffff",
                              }
                            : {
                                backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`,
                                borderColor: `color-mix(in srgb, ${color} 45%, transparent)`,
                                color,
                              }
                        }
                        className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] border"
                      >
                        <DistroLogo
                          distro={stage.distro}
                          className="h-7 w-7"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            style={{ color }}
                            className="font-mono text-[11px] font-bold"
                          >
                            PHASE {stage.phase} · {stage.distroName}
                          </span>
                          <span
                            style={{
                              borderColor: `color-mix(in srgb, ${color} 35%, transparent)`,
                              backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
                            }}
                            className="rounded-[2px] border px-2 py-0.5 text-[10px] font-medium text-fg-secondary"
                          >
                            {DIFFICULTY_LABELS[stage.difficulty]} ·{" "}
                            {stage.distroNoteFa}
                          </span>
                        </div>
                        <h2 className="text-base font-black text-fg sm:text-lg">
                          {stage.titleFa}
                        </h2>
                        <p className="text-xs leading-[1.8] text-fg-secondary">
                          {stage.subtitleFa}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-end tabular-nums">
                      <div className="text-xs font-bold text-fg">
                        {toFarsiDigits(stageDone)} / {toFarsiDigits(items.length)}
                      </div>
                      <div className="mt-1.5 h-1.5 w-16 overflow-hidden rounded-full bg-raised">
                        <div
                          style={{
                            width: `${stagePercent}%`,
                            backgroundColor: color,
                          }}
                          className="h-full rounded-full transition-[width] duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Branching Mission Nodes along the Spine */}
              <ol className="relative space-y-4">
                {items.map((scenario, itemIdx) => {
                  const isStartSide = itemIdx % 2 === 0;
                  const doneSteps = mounted
                    ? (completedSteps[scenario.id]?.length ?? 0)
                    : 0;
                  const totalSteps = scenario.steps.length;
                  const isCompleted =
                    mounted && completedScenarios.includes(scenario.id);
                  const isCurrentResume = resumeScenario?.id === scenario.id;
                  const globalNum = String(
                    globalOrderMap.get(scenario.id) ?? itemIdx + 1
                  ).padStart(2, "0");

                  return (
                    <li
                      key={scenario.id}
                      id={`mission-${scenario.id}`}
                      className="relative grid scroll-mt-32 grid-cols-1 md:grid-cols-2 md:gap-12"
                    >
                      {/* Spine Joint Node (Distro-colored) */}
                      <div
                        aria-hidden="true"
                        style={
                          isCompleted
                            ? {
                                backgroundColor: color,
                                borderColor: color,
                                color: "#ffffff",
                              }
                            : isCurrentResume
                              ? {
                                  borderColor: color,
                                  color,
                                  boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 24%, transparent)`,
                                }
                              : {
                                  borderColor: `color-mix(in srgb, ${color} 60%, var(--color-hairline))`,
                                  color,
                                }
                        }
                        className="absolute top-6 start-4 z-10 flex h-5 w-5 translate-x-1/2 items-center justify-center rounded-full border bg-canvas md:start-1/2"
                      >
                        {isCompleted ? (
                          <Check className="h-3 w-3" strokeWidth={2.75} />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        )}
                      </div>

                      {/* Horizontal Dashed Connector Stem (Desktop, Distro-colored) */}
                      <div
                        aria-hidden="true"
                        style={{
                          borderTopColor: `color-mix(in srgb, ${color} 55%, transparent)`,
                        }}
                        className={cn(
                          "pointer-events-none absolute top-[34px] hidden h-px w-6 border-t border-dashed md:block",
                          isStartSide ? "end-1/2 me-2.5" : "start-1/2 ms-2.5"
                        )}
                      />

                      {/* Card Placement: Start column or End column on Desktop */}
                      <div
                        className={cn(
                          "ps-10 md:ps-0",
                          isStartSide ? "md:col-start-1" : "md:col-start-2"
                        )}
                      >
                        <Link
                          href={`/learn/${scenario.id}`}
                          style={{
                            borderInlineStartWidth: "3px",
                            borderInlineStartColor: color,
                            borderColor: isCurrentResume
                              ? color
                              : undefined,
                            boxShadow: isCurrentResume
                              ? `0 0 0 1px color-mix(in srgb, ${color} 35%, transparent)`
                              : undefined,
                          }}
                          className="group focus-ring-geist flex flex-col gap-4 border border-hairline bg-surface p-5 transition-colors duration-150 ease-out hover:bg-canvas-alt"
                        >
                          {/* Top row: number, distro mini emblem, badges, duration */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                dir="ltr"
                                style={{ color }}
                                className="font-mono text-lg font-black leading-none tabular-nums"
                              >
                                {globalNum}
                              </span>
                              <DistroLogo
                                distro={stage.distro}
                                style={{ color }}
                                className="h-4 w-4 opacity-90"
                              />
                              {isCurrentResume && !isCompleted && (
                                <span
                                  style={{ backgroundColor: color }}
                                  className="rounded-[2px] px-2 py-0.5 text-[10px] font-bold text-white"
                                >
                                  {isResumingInProgress
                                    ? "ادامه از اینجا"
                                    : "گام بعدی"}
                                </span>
                              )}
                              {isCompleted && (
                                <span
                                  style={{ backgroundColor: color }}
                                  className="inline-flex items-center gap-1 rounded-[2px] px-2 py-0.5 text-[10px] font-semibold text-white"
                                >
                                  <Check
                                    className="h-2.5 w-2.5"
                                    strokeWidth={2.5}
                                  />
                                  <span>تکمیل‌شده</span>
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-[11px] tabular-nums text-fg-muted">
                              <Clock className="h-3 w-3" strokeWidth={1.6} />
                              <span>
                                {toFarsiDigits(scenario.estimatedMinutes)} دقیقه
                              </span>
                              <span>·</span>
                              <span>
                                {toFarsiDigits(doneSteps)}/
                                {toFarsiDigits(totalSteps)} مرحله
                              </span>
                            </span>
                          </div>

                          {/* Title & Description */}
                          <div className="space-y-1.5 text-start">
                            <h3 className="text-sm font-bold leading-[1.5] text-fg sm:text-[15px]">
                              {renderBidiText(scenario.titleFa)}
                            </h3>
                            <p className="line-clamp-2 text-xs leading-[1.85] text-fg-secondary">
                              {renderBidiText(scenario.descriptionFa)}
                            </p>
                          </div>

                          {/* Commands & Action */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                            <div
                              dir="ltr"
                              className="flex flex-wrap items-center gap-1"
                            >
                              {scenario.taughtCommands.map((cmd) => (
                                <code
                                  key={cmd}
                                  className="rounded-[2px] border border-hairline bg-canvas-alt px-1.5 py-0.5 font-mono text-[10px] font-medium text-fg-secondary"
                                >
                                  {cmd}
                                </code>
                              ))}
                            </div>

                            <span
                              style={{ color }}
                              className="inline-flex items-center gap-1 text-[11px] font-bold"
                            >
                              <span>
                                {isCompleted
                                  ? "مرور"
                                  : doneSteps > 0 || isCurrentResume
                                    ? "ادامه"
                                    : "شروع"}
                              </span>
                              <ArrowLeft
                                className="h-3 w-3 transition-transform duration-150 group-hover:-translate-x-1"
                                strokeWidth={2.2}
                              />
                            </span>
                          </div>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Flow Arrow to Next Distro Phase */}
              {stageIdx < populatedStages.length - 1 && (
                <div
                  aria-hidden="true"
                  className="relative z-10 flex ps-1.5 pt-2 md:justify-center md:ps-0"
                >
                  <div
                    style={{
                      borderColor: `color-mix(in srgb, ${color} 55%, var(--color-hairline))`,
                      color,
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-full border bg-canvas"
                  >
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} />
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
