"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Activity,
  Archive,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  Award,
  BarChart3,
  Binary,
  BookOpen,
  Boxes,
  Bug,
  Check,
  ClipboardCheck,
  Clock,
  Compass,
  Container,
  Copy,
  Cpu,
  Crosshair,
  Crown,
  Database,
  DatabaseZap,
  EyeOff,
  FileCode2,
  FileKey2,
  FilePlus2,
  FileSearch,
  FileWarning,
  Filter,
  Fingerprint,
  Flame,
  FolderCog,
  FolderSearch,
  FolderTree,
  Gauge,
  GitCompareArrows,
  Globe,
  HardDrive,
  Hash,
  HelpCircle,
  History,
  KeyRound,
  KeySquare,
  Layers,
  Link2,
  Lock,
  Network,
  PackageSearch,
  PenLine,
  Radar,
  RefreshCw,
  Replace,
  Rocket,
  ScanSearch,
  Scissors,
  ScrollText,
  ServerCrash,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Skull,
  SlidersHorizontal,
  Table,
  Terminal,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  Wand2,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ScenarioDoc } from "@/types/schema";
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
  titleFa: string;
  scenarioIds: string[];
}

const MISSION_ICONS: Record<string, LucideIcon> = {
  "01-navigation-basics": Compass,
  "02-file-detective": FileSearch,
  "03-file-management": FolderCog,
  "04-permissions-rescue": KeyRound,
  "05-log-hunter": ScrollText,
  "06-pipes-and-redirection": Workflow,
  "07-first-files-touch": FilePlus2,
  "08-hidden-files-explorer": EyeOff,
  "09-who-am-i-system": UserCheck,
  "10-reading-top-and-bottom": BookOpen,
  "11-counting-words-and-lines": Hash,
  "12-visualizing-tree": FolderTree,
  "13-safe-renaming-moving": ArrowLeftRight,
  "14-copying-folders-safely": Copy,
  "15-cleaning-temp-files": Trash2,
  "16-writing-notes-echo": PenLine,
  "17-getting-help-man": HelpCircle,
  "18-env-and-variables": SlidersHorizontal,
  "19-sorting-data-lists": ArrowUpDown,
  "20-removing-duplicates-uniq": Filter,
  "21-slicing-columns-cut": Scissors,
  "22-character-transform-tr": Replace,
  "23-search-replace-sed": Wand2,
  "24-grep-case-and-invert": ScanSearch,
  "25-find-by-type-and-name": FolderSearch,
  "26-disk-usage-inspector": HardDrive,
  "27-system-health-check": Activity,
  "28-chmod-numeric-mastery": ShieldCheck,
  "29-command-chaining-and": Link2,
  "30-history-and-aliases": History,
  "31-csv-sales-report": Table,
  "32-config-env-sanitizer": FileCode2,
  "33-nested-project-scaffold": Boxes,
  "34-nginx-access-basics": Globe,
  "35-backup-and-verify": Archive,
  "36-top-error-ips": Network,
  "37-log-level-summary": BarChart3,
  "38-data-cleaning-pipeline": Filter,
  "39-security-audit-permissions": Lock,
  "40-deploy-script-preparation": Rocket,
  "41-incident-500-triage": Siren,
  "42-secret-leak-hunter": KeySquare,
  "43-user-database-extract": Users,
  "44-disk-bloat-cleanup": DatabaseZap,
  "45-api-latency-analysis": Gauge,
  "46-batch-config-migration": GitCompareArrows,
  "47-devops-release-checklist": ClipboardCheck,
  "48-text-etl-pipeline": Layers,
  "49-server-forensics-report": ShieldAlert,
  "50-final-linux-mastery": Award,
  "51-multi-log-correlation": Radar,
  "52-nginx-ddos-mitigation": Shield,
  "53-csv-revenue-audit": Database,
  "54-stale-artifact-purge": Trash2,
  "55-cron-log-failure-hunt": Clock,
  "56-ssh-hardening-audit": FileKey2,
  "57-env-drift-detector": GitCompareArrows,
  "58-compose-security-sanitizer": Container,
  "59-passwd-account-audit": UserCog,
  "60-access-log-bot-hunter": Bug,
  "61-database-dump-sanitizer": FileWarning,
  "62-systemd-service-triage": ServerCrash,
  "63-ci-artifact-quarantine": PackageSearch,
  "64-api-rate-limit-forensics": Zap,
  "65-multi-tenant-permission-fix": Lock,
  "66-zero-downtime-release-prep": RefreshCw,
  "67-hidden-miner-forensics": Skull,
  "68-log-normalization-etl": Binary,
  "69-credential-exfil-investigation": Fingerprint,
  "70-payment-outage-war-room": Flame,
  "71-compliance-hardening-sprint": ShieldCheck,
  "72-pipeline-data-warehouse": Workflow,
  "73-supply-chain-audit": Crosshair,
  "74-disaster-recovery-drill": Wrench,
  "75-kernel-and-resource-triage": Cpu,
  "76-red-team-intrusion-hunt": ShieldAlert,
  "77-ultimate-linux-grandmaster": Crown,
};

export const ROADMAP_STAGES: RoadmapStageDef[] = [
  {
    id: "stage-01-navigation",
    phase: "01",
    distro: "mint",
    distroName: "Mint",
    titleFa: "قدم‌های اول و ناوبری",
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
    titleFa: "مدیریت فایل و محتوا",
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
    titleFa: "شل، متغیرها و زنجیره‌سازی",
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
    titleFa: "پردازش متن و پایپ",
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
    titleFa: "جستجو، مجوز و سلامت سرور",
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
    distroName: "Alpine",
    titleFa: "پروژه‌های عملی و وب‌سرور",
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
    distroName: "Arch",
    titleFa: "تحلیل داده، امنیت و بحران",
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
    titleFa: "مهندسی SRE و بهینه‌سازی",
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
  {
    id: "stage-09-hardening-ops",
    phase: "09",
    distro: "nixos",
    distroName: "NixOS",
    titleFa: "امنیت، ممیزی و عملیات سرور",
    scenarioIds: [
      "51-multi-log-correlation",
      "52-nginx-ddos-mitigation",
      "53-csv-revenue-audit",
      "54-stale-artifact-purge",
      "55-cron-log-failure-hunt",
      "56-ssh-hardening-audit",
      "57-env-drift-detector",
      "58-compose-security-sanitizer",
      "59-passwd-account-audit",
      "60-access-log-bot-hunter",
      "61-database-dump-sanitizer",
      "62-systemd-service-triage",
      "63-ci-artifact-quarantine",
    ],
  },
  {
    id: "stage-10-grandmaster-ctf",
    phase: "10",
    distro: "lfs",
    distroName: "LFS",
    titleFa: "چالش‌های استاد بزرگ، CTF و بحران",
    scenarioIds: [
      "64-api-rate-limit-forensics",
      "65-multi-tenant-permission-fix",
      "66-zero-downtime-release-prep",
      "67-hidden-miner-forensics",
      "68-log-normalization-etl",
      "69-credential-exfil-investigation",
      "70-payment-outage-war-room",
      "71-compliance-hardening-sprint",
      "72-pipeline-data-warehouse",
      "73-supply-chain-audit",
      "74-disaster-recovery-drill",
      "75-kernel-and-resource-triage",
      "76-red-team-intrusion-hunt",
      "77-ultimate-linux-grandmaster",
    ],
  },
];

/** Strip redundant "ماموریت ۱۲: " prefix so roadmap nodes read clean and scannable */
function cleanMissionTitle(titleFa: string): string {
  return titleFa.replace(/^ماموریت\s+[۰-۹0-9]+\s*[:：]\s*/, "");
}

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
        titleFa: "مراحل تکمیلی",
        scenarioIds: unassigned.map((s) => s.id),
      },
      items: unassigned,
    });
  }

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

  return (
    <div className="space-y-8">
      {/* Quiet Single-Line Distro Jump Strip (Simplest -> Most Complex) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="پرش به فازهای نقشه راه"
          className="flex flex-wrap items-center gap-x-4 gap-y-2"
        >
          {populatedStages.map(({ stage, items }) => {
            const color = DISTRO_COLORS[stage.distro];
            const stageDone = mounted
              ? items.filter((s) => completedScenarios.includes(s.id)).length
              : 0;
            const allDone = stageDone === items.length && items.length > 0;

            return (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                className={cn(
                  "focus-ring-geist inline-flex items-center gap-1.5 text-xs transition-opacity duration-150 hover:opacity-100",
                  allDone
                    ? "font-semibold text-fg opacity-100"
                    : "text-fg-secondary opacity-80 hover:text-fg"
                )}
              >
                <DistroLogo
                  distro={stage.distro}
                  style={{ color }}
                  className="h-3.5 w-3.5 shrink-0"
                />
                <span dir="ltr" className="font-mono text-[11px]">
                  {stage.distroName}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Quiet inline Resume link (only when user has saved position) */}
        {hasSavedPosition && resumeScenario && (
          <Link
            href={`/learn/${resumeScenario.id}`}
            style={{ color: resumeColor }}
            className="focus-ring-geist inline-flex items-center gap-1.5 text-xs font-semibold hover:underline underline-offset-4"
          >
            <span>
              {isResumingInProgress ? "ادامه:" : "گام بعدی:"}{" "}
              {cleanMissionTitle(resumeScenario.titleFa)}
            </span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          </Link>
        )}
      </div>

      {/* True roadmap.sh-style Clean Architectural Spine */}
      <div className="relative mx-auto max-w-4xl space-y-14 pb-10">
        {/* Continuous quiet vertical spine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-6 bottom-6 start-3 w-px bg-hairline md:start-1/2 md:translate-x-1/2"
        />

        {populatedStages.map(({ stage, items }) => {
          const color = DISTRO_COLORS[stage.distro];
          const stageDone = mounted
            ? items.filter((s) => completedScenarios.includes(s.id)).length
            : 0;

          return (
            <section
              key={stage.id}
              id={stage.id}
              className="relative scroll-mt-24 space-y-5"
            >
              {/* Colored vertical segment for this distro */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: color, opacity: 0.35 }}
                className="pointer-events-none absolute top-11 bottom-2 start-3 w-px md:start-1/2 md:translate-x-1/2"
              />

              {/* Compact Distro Phase Node centered on the spine */}
              <div className="relative z-10 flex md:justify-center">
                <div
                  style={{
                    borderColor: `color-mix(in srgb, ${color} 45%, var(--color-hairline))`,
                  }}
                  className="inline-flex items-center gap-3 rounded-[4px] border bg-canvas px-4 py-2.5"
                >
                  <DistroLogo
                    distro={stage.distro}
                    style={{ color }}
                    className="h-5 w-5 shrink-0"
                  />
                  <div className="flex items-baseline gap-2.5">
                    <h2 className="text-sm font-bold text-fg">
                      {stage.titleFa}
                    </h2>
                    <span
                      dir="ltr"
                      style={{ color }}
                      className="font-mono text-[11px] font-medium"
                    >
                      {stage.distroName}
                    </span>
                  </div>
                  <span className="ms-1 font-mono text-[11px] text-fg-muted tabular-nums">
                    {toFarsiDigits(stageDone)}/{toFarsiDigits(items.length)}
                  </span>
                </div>
              </div>

              {/* Compact Branching Nodes — Mirrored symmetry on desktop */}
              <ol className="relative space-y-2.5">
                {items.map((scenario, itemIdx) => {
                  const isStartSide = itemIdx % 2 === 0;
                  const MissionIcon = MISSION_ICONS[scenario.id] ?? Terminal;
                  const doneSteps = mounted
                    ? (completedSteps[scenario.id]?.length ?? 0)
                    : 0;
                  const totalSteps = scenario.steps.length;
                  const isCompleted =
                    mounted && completedScenarios.includes(scenario.id);
                  const isCurrentResume =
                    hasSavedPosition && resumeScenario?.id === scenario.id;
                  const globalNum = String(
                    globalOrderMap.get(scenario.id) ?? itemIdx + 1
                  ).padStart(2, "0");

                  return (
                    <li
                      key={scenario.id}
                      id={`mission-${scenario.id}`}
                      className="relative grid scroll-mt-32 grid-cols-1 md:grid-cols-2 md:gap-10"
                    >
                      {/* Spine Joint Dot */}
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
                                backgroundColor: color,
                                boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 22%, transparent)`,
                              }
                              : {
                                borderColor: color,
                              }
                        }
                        className="absolute top-1/2 start-3 z-10 flex h-3.5 w-3.5 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-canvas md:start-1/2"
                      >
                        {isCompleted && (
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        )}
                      </div>

                      {/* Thin Horizontal Stem to Node (Desktop) */}
                      <div
                        aria-hidden="true"
                        style={{
                          borderTopColor: `color-mix(in srgb, ${color} 40%, transparent)`,
                        }}
                        className={cn(
                          "pointer-events-none absolute top-1/2 hidden h-px w-5 border-t border-dashed md:block",
                          isStartSide ? "end-1/2 me-2" : "start-1/2 ms-2"
                        )}
                      />

                      {/* Clean Compact Node: Right cards -> Icon Right + Text Right; Left cards -> Icon Left + Text Left */}
                      <div
                        className={cn(
                          "ps-8 md:ps-0",
                          isStartSide ? "md:col-start-1" : "md:col-start-2"
                        )}
                      >
                        <Link
                          href={`/learn/${scenario.id}`}
                          style={{
                            borderColor: isCurrentResume ? color : undefined,
                          }}
                          className={cn(
                            "group focus-ring-geist flex items-center justify-between gap-3 rounded-[4px] border border-hairline bg-surface px-3.5 py-3 transition-colors duration-150 hover:border-line-strong hover:bg-canvas-alt",
                            !isStartSide && "md:flex-row-reverse",
                            isCompleted && "opacity-75 hover:opacity-100"
                          )}
                        >
                          {/* Icon + Text Block (mirrored on left-side cards) */}
                          <div
                            className={cn(
                              "flex min-w-0 items-center gap-3",
                              !isStartSide && "md:flex-row-reverse"
                            )}
                          >
                            {/* Dedicated Mission Icon */}
                            <div
                              style={{
                                color,
                                backgroundColor: `color-mix(in srgb, ${color} 10%, transparent)`,
                                borderColor: `color-mix(in srgb, ${color} 28%, transparent)`,
                              }}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border"
                            >
                              <MissionIcon className="h-4 w-4" strokeWidth={1.85} />
                            </div>

                            {/* Title + Commands */}
                            <div
                              className={cn(
                                "min-w-0 text-start",
                                !isStartSide && "md:text-end"
                              )}
                            >
                              <div className="truncate text-[13px] font-semibold text-fg">
                                {renderBidiText(
                                  cleanMissionTitle(scenario.titleFa)
                                )}
                              </div>
                              <div
                                dir="ltr"
                                className={cn(
                                  "mt-0.5 truncate font-mono text-[11px] text-fg-muted",
                                  isStartSide
                                    ? "text-end"
                                    : "text-end md:text-start"
                                )}
                              >
                                <span
                                  style={{ color }}
                                  className="me-1.5 font-bold tabular-nums opacity-85"
                                >
                                  {globalNum}
                                </span>
                                {scenario.taughtCommands.slice(0, 4).join(" · ")}
                              </div>
                            </div>
                          </div>

                          {/* Status / Hover Arrow on inner (spine-facing) side */}
                          <div
                            className={cn(
                              "flex shrink-0 items-center gap-1.5",
                              !isStartSide && "md:flex-row-reverse"
                            )}
                          >
                            {isCurrentResume && !isCompleted ? (
                              <span
                                style={{ color }}
                                className="text-[11px] font-bold"
                              >
                                ادامه
                              </span>
                            ) : isCompleted ? (
                              <Check
                                style={{ color }}
                                className="h-3.5 w-3.5"
                                strokeWidth={2.5}
                              />
                            ) : doneSteps > 0 ? (
                              <span className="font-mono text-[11px] text-fg-muted tabular-nums">
                                {toFarsiDigits(doneSteps)}/
                                {toFarsiDigits(totalSteps)}
                              </span>
                            ) : null}

                            {isStartSide ? (
                              <ArrowLeft
                                className="h-3.5 w-3.5 text-fg-muted opacity-0 transition-all duration-150 group-hover:-translate-x-0.5 group-hover:text-fg group-hover:opacity-100"
                                strokeWidth={2}
                              />
                            ) : (
                              <>
                                <ArrowLeft
                                  className="h-3.5 w-3.5 text-fg-muted opacity-0 transition-all duration-150 group-hover:-translate-x-0.5 group-hover:text-fg group-hover:opacity-100 md:hidden"
                                  strokeWidth={2}
                                />
                                <ArrowRight
                                  className="hidden h-3.5 w-3.5 text-fg-muted opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-fg group-hover:opacity-100 md:block"
                                  strokeWidth={2}
                                />
                              </>
                            )}
                          </div>
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
