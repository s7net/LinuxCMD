"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  Check,
  Clock,
  Compass,
  FolderKanban,
  Terminal,
  FileText,
  ShieldCheck,
  Server,
  Lock,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import type { Difficulty, ScenarioDoc } from "@/types/schema";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface RoadmapStageDef {
  id: string;
  phase: string;
  titleFa: string;
  subtitleFa: string;
  difficulty: Difficulty;
  icon: LucideIcon;
  scenarioIds: string[];
}

export const ROADMAP_STAGES: RoadmapStageDef[] = [
  {
    id: "stage-01-navigation",
    phase: "01",
    titleFa: "قدم‌های اول و ناوبری ترمینال",
    subtitleFa: "شناخت محیط خط فرمان، حرکت بین پوشه‌ها، فایل‌های مخفی و راهنماها",
    difficulty: "beginner",
    icon: Compass,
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
    titleFa: "مدیریت فایل‌ها و خواندن محتوا",
    subtitleFa: "ساخت، کپی، جابه‌جایی، تغییر نام، خواندن و شمارش فایل‌ها",
    difficulty: "beginner",
    icon: FolderKanban,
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
    titleFa: "مهارت‌های شل، متغیرها و زنجیره‌سازی",
    subtitleFa: "پاک‌سازی ایمن، نوشتن خروجی، متغیرهای محیطی، تاریخچه و &&",
    difficulty: "beginner",
    icon: Terminal,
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
    titleFa: "پردازش متن، پایپ و فیلترهای حرفه‌ای",
    subtitleFa: "ترکیب دستورات با | و کار با grep، sort، uniq، cut، tr و sed",
    difficulty: "intermediate",
    icon: FileText,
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
    titleFa: "جستجو، مجوزها و پایش سلامت سرور",
    subtitleFa: "شکار فایل با find، مجوزهای عددی chmod، فضای دیسک، رم و پردازش‌ها",
    difficulty: "intermediate",
    icon: ShieldCheck,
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
    titleFa: "سناریوهای واقعی پروژه و وب‌سرور",
    subtitleFa: "گزارش CSV، اصلاح .env، اسکلت پروژه، لاگ Nginx و بکاپ‌گیری",
    difficulty: "intermediate",
    icon: Server,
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
    titleFa: "تحلیل داده، امنیت و واکنش به بحران",
    subtitleFa: "پایپ‌های چندمرحله‌ای، ممیزی کلید SSH، خطای ۵۰۰ و کشف نشت رمز",
    difficulty: "advanced",
    icon: Lock,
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
    titleFa: "مهندسی SRE و آزمون نهایی تسلط",
    subtitleFa: "بهینه‌سازی دیسک، تحلیل تاخیر API، پایپ‌لاین ETL و جرم‌شناسی سرور",
    difficulty: "advanced",
    icon: Rocket,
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
  mounted: boolean;
}

export function LearnRoadmap({
  scenarios,
  completedScenarios,
  completedSteps,
  mounted,
}: LearnRoadmapProps) {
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
        titleFa: "ماموریت‌های تکمیلی",
        subtitleFa: "تمرین‌های بیشتر برای تثبیت مهارت‌ها",
        difficulty: "intermediate",
        icon: Terminal,
        scenarioIds: unassigned.map((s) => s.id),
      },
      items: unassigned,
    });
  }

  // Find the first uncompleted mission across the roadmap to highlight as "Next Step"
  const orderedFlat = populatedStages.flatMap((entry) => entry.items);
  const nextScenario = mounted
    ? orderedFlat.find((s) => !completedScenarios.includes(s.id)) ??
      orderedFlat[0]
    : orderedFlat[0];

  // Global sequential index in the roadmap (1..N)
  const globalOrderMap = new Map<string, number>();
  orderedFlat.forEach((s, i) => globalOrderMap.set(s.id, i + 1));

  return (
    <div className="space-y-8">
      {/* Quick Jump Banner to Next Recommended Step */}
      {nextScenario && (
        <div className="flex flex-col items-start justify-between gap-4 border border-hairline bg-surface p-5 sm:flex-row sm:items-center">
          <div className="space-y-1 text-start">
            <div className="flex items-center gap-2 text-[11px] font-medium text-fg-muted">
              <span className="inline-block h-2 w-2 rounded-full bg-fg" />
              <span>گام پیشنهادی بعدی در نقشه راه</span>
            </div>
            <p className="text-sm font-bold text-fg sm:text-base">
              {renderBidiText(nextScenario.titleFa)}
            </p>
          </div>
          <Link
            href={`/learn/${nextScenario.id}`}
            className="focus-ring-geist inline-flex h-9 shrink-0 items-center gap-2 rounded-[2px] bg-fg px-4 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
          >
            <span>شروع این مرحله</span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
          </Link>
        </div>
      )}

      {/* Stage Quick-Jump Pills (Mini Map) */}
      <nav
        aria-label="فهرست فازهای نقشه راه"
        className="flex flex-wrap items-center gap-1.5"
      >
        {populatedStages.map(({ stage, items }) => {
          const stageDone = mounted
            ? items.filter((s) => completedScenarios.includes(s.id)).length
            : 0;
          const allDone = stageDone === items.length && items.length > 0;
          return (
            <a
              key={stage.id}
              href={`#${stage.id}`}
              className={cn(
                "focus-ring-geist inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 text-[11px] transition-colors duration-150",
                allDone
                  ? "border-fg bg-fg font-semibold text-canvas"
                  : "border-hairline bg-canvas-alt text-fg-secondary hover:border-line-strong hover:text-fg"
              )}
            >
              <span dir="ltr" className="font-mono text-[10px] opacity-70">
                {stage.phase}
              </span>
              <span>{stage.titleFa}</span>
              <span className="font-mono text-[10px] tabular-nums opacity-70">
                {toFarsiDigits(stageDone)}/{toFarsiDigits(items.length)}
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
          const StageIcon = stage.icon;
          const stageDone = mounted
            ? items.filter((s) => completedScenarios.includes(s.id)).length
            : 0;
          const stagePercent =
            items.length > 0 ? Math.round((stageDone / items.length) * 100) : 0;
          const isStageComplete = stageDone === items.length && items.length > 0;

          return (
            <section
              key={stage.id}
              id={stage.id}
              className="relative scroll-mt-24 space-y-6"
            >
              {/* Phase Hub Node (Centered on Spine on Desktop, Start-aligned on Mobile) */}
              <div className="relative z-10 flex md:justify-center">
                <div
                  className={cn(
                    "w-full border bg-canvas p-5 transition-colors md:max-w-xl",
                    isStageComplete ? "border-fg" : "border-line-strong"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 text-start">
                      <div
                        className={cn(
                          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border",
                          isStageComplete
                            ? "border-fg bg-fg text-canvas"
                            : "border-hairline bg-surface text-fg"
                        )}
                      >
                        <StageIcon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            dir="ltr"
                            className="font-mono text-[11px] font-bold text-fg-muted"
                          >
                            PHASE {stage.phase}
                          </span>
                          <span className="rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 text-[10px] font-medium text-fg-secondary">
                            {DIFFICULTY_LABELS[stage.difficulty]}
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
                          style={{ width: `${stagePercent}%` }}
                          className="h-full rounded-full bg-fg transition-[width] duration-300"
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
                  const isNext = nextScenario?.id === scenario.id;
                  const globalNum = String(
                    globalOrderMap.get(scenario.id) ?? itemIdx + 1
                  ).padStart(2, "0");

                  return (
                    <li
                      key={scenario.id}
                      className="relative grid grid-cols-1 md:grid-cols-2 md:gap-12"
                    >
                      {/* Spine Joint Node */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          "absolute top-6 start-4 z-10 flex h-5 w-5 translate-x-1/2 items-center justify-center rounded-full border md:start-1/2",
                          isCompleted
                            ? "border-fg bg-fg text-canvas"
                            : isNext
                              ? "border-fg bg-canvas text-fg ring-4 ring-fg/15"
                              : "border-line-strong bg-canvas text-fg-muted"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="h-3 w-3" strokeWidth={2.75} />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        )}
                      </div>

                      {/* Horizontal Dashed Connector Stem (Desktop) */}
                      <div
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute top-[34px] hidden h-px w-6 border-t border-dashed border-line-strong md:block",
                          isStartSide ? "end-1/2 me-2.5" : "start-1/2 ms-2.5"
                        )}
                      />

                      {/* Card Placement: Start column or End column on Desktop */}
                      <div
                        className={cn(
                          "ps-10 md:ps-0",
                          isStartSide
                            ? "md:col-start-1"
                            : "md:col-start-2"
                        )}
                      >
                        <Link
                          href={`/learn/${scenario.id}`}
                          className={cn(
                            "group focus-ring-geist flex flex-col gap-4 border bg-surface p-5 transition-colors duration-150 ease-out hover:bg-fg",
                            isNext
                              ? "border-fg"
                              : "border-hairline hover:border-fg"
                          )}
                        >
                          {/* Top row: number, badges, duration */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                dir="ltr"
                                className="font-mono text-lg font-black leading-none tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/65"
                              >
                                {globalNum}
                              </span>
                              {isNext && !isCompleted && (
                                <span className="rounded-[2px] bg-fg px-2 py-0.5 text-[10px] font-bold text-canvas transition-colors duration-150 group-hover:bg-canvas group-hover:text-fg">
                                  گام بعدی
                                </span>
                              )}
                              {isCompleted && (
                                <span className="inline-flex items-center gap-1 rounded-[2px] bg-fg px-2 py-0.5 text-[10px] font-semibold text-canvas transition-colors duration-150 group-hover:bg-canvas group-hover:text-fg">
                                  <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                                  <span>تکمیل‌شده</span>
                                </span>
                              )}
                            </div>

                            <span className="inline-flex items-center gap-1.5 text-[11px] tabular-nums text-fg-muted transition-colors duration-150 group-hover:text-canvas/70">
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
                            <h3 className="text-sm font-bold leading-[1.5] text-fg transition-colors duration-150 group-hover:text-canvas sm:text-[15px]">
                              {renderBidiText(scenario.titleFa)}
                            </h3>
                            <p className="line-clamp-2 text-xs leading-[1.85] text-fg-secondary transition-colors duration-150 group-hover:text-canvas/75">
                              {renderBidiText(scenario.descriptionFa)}
                            </p>
                          </div>

                          {/* Commands & Action */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3 transition-colors duration-150 group-hover:border-canvas/15">
                            <div
                              dir="ltr"
                              className="flex flex-wrap items-center gap-1"
                            >
                              {scenario.taughtCommands.map((cmd) => (
                                <code
                                  key={cmd}
                                  className="rounded-[2px] border border-hairline bg-canvas-alt px-1.5 py-0.5 font-mono text-[10px] font-medium text-fg-secondary transition-colors duration-150 group-hover:border-canvas/25 group-hover:bg-canvas/10 group-hover:text-canvas"
                                >
                                  {cmd}
                                </code>
                              ))}
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-fg transition-colors duration-150 group-hover:text-canvas">
                              <span>
                                {isCompleted
                                  ? "مرور"
                                  : doneSteps > 0
                                    ? "ادامه"
                                    : "شروع"}
                              </span>
                              <ArrowLeft
                                className="h-3 w-3 transition-transform duration-150 group-hover:-translate-x-1"
                                strokeWidth={2}
                              />
                            </span>
                          </div>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Flow Arrow to Next Phase */}
              {stageIdx < populatedStages.length - 1 && (
                <div
                  aria-hidden="true"
                  className="relative z-10 flex ps-1.5 pt-2 md:justify-center md:ps-0"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border border-hairline bg-canvas text-fg-muted">
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} />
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
