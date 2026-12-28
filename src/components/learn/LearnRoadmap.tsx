"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Archive,
  ArrowLeft,
  ArrowLeftRight,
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
} from "@/components/learn/DistroLogos";
import { cn, toFarsiDigits } from "@/lib/utils";

import { ROADMAP_STAGES } from "./chapters";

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

/** Strip redundant "ماموریت ۱۲: " prefix so roadmap nodes read clean and scannable */
function cleanMissionTitle(titleFa: string): string {
  return titleFa.replace(/^ماموریت\s+[۰-۹0-9]+\s*[:：]\s*/, "");
}

export interface LearnRoadmapProps {
  scenarios: ScenarioDoc[];
  completedScenarios: string[];
  completedSteps: Record<string, number[]>;
  lastVisitedScenarioId: string | null;
  searching: boolean;
  mounted: boolean;
}

export function LearnRoadmap({
  scenarios,
  completedScenarios,
  completedSteps,
  lastVisitedScenarioId,
  searching,
  mounted,
}: LearnRoadmapProps) {
  const [selected, setSelected] = useState("");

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
        phase: String(ROADMAP_STAGES.length + 1),
        distro: "gentoo",
        distroName: "Linux",
        titleFa: "مراحل تکمیلی",
        scenarioIds: unassigned.map((s) => s.id),
      },
      items: unassigned,
    });
  }

  const orderedFlat = populatedStages.flatMap((entry) => entry.items);
  const done = (s: ScenarioDoc) => mounted && completedScenarios.includes(s.id);
  const last = mounted && orderedFlat.find(s => s.id === lastVisitedScenarioId);
  const resume = last && !done(last) ? last : orderedFlat.find(s => !done(s)) ?? orderedFlat[0];
  if (!resume) return null;
  const active = populatedStages.find(({stage}) => stage.id === selected)
    ?? populatedStages.find(({items}) => items.includes(resume)) ?? populatedStages[0];
  if (!active) return null;
  const count = (items: ScenarioDoc[]) => toFarsiDigits(items.filter(done).length) + " از " + toFarsiDigits(items.length);
  const chapters = searching ? populatedStages : [active];
  return (
    <div className={cn("grid items-start gap-6", !searching && "lg:grid-cols-[290px_minmax(0,1fr)]")}>
      {!searching && <aside className="min-w-0">
        <label className="block lg:hidden">
          <span className="mb-2 block text-sm text-fg-secondary">انتخاب فصل</span>
          <select className="w-full rounded-xl border border-hairline bg-surface p-3 text-sm" value={active.stage.id} onChange={e => setSelected(e.target.value)}>
            {populatedStages.map(({stage}) => <option key={stage.id} value={stage.id}>{toFarsiDigits(Number(stage.phase))} · {stage.titleFa}</option>)}
          </select>
        </label>
        <nav aria-label="فصل‌های دوره" className="hidden rounded-2xl border border-hairline bg-surface p-2 lg:block">
          <h2 className="px-3 py-4 text-sm font-bold">فصل‌های دوره</h2>
          {populatedStages.map(({stage,items}) => (
            <button key={stage.id} aria-current={active.stage === stage ? "step" : undefined}
              onClick={() => setSelected(stage.id)}
              className={cn("focus-ring-geist flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-start transition-colors", active.stage === stage ? "bg-emerald-500/10 ring-1 ring-inset ring-emerald-500/30" : "hover:bg-raised")}>
              <DistroLogo distro={stage.distro} style={{color:DISTRO_COLORS[stage.distro]}} className="size-5 shrink-0" />
              <span className="flex-1 text-[13px] font-medium leading-6">{renderBidiText(stage.titleFa)}
                <span className="block text-xs font-normal text-fg-muted">{count(items)} درس</span>
              </span>
              {items.every(done) && <Check className="size-4 text-emerald-500" />}
            </button>
          ))}
        </nav>
      </aside>}
      <div className="min-w-0 space-y-8">
        {chapters.map(({stage,items}) => {
          const next = items.includes(resume) ? resume : items.find(s => !done(s)) ?? items[0] ?? resume;
          return <section key={stage.id} className="space-y-4">
            <header className="rounded-2xl border border-hairline bg-linear-to-bl from-emerald-500/10 to-surface p-5 sm:p-6">
              <div className="flex items-center justify-between text-xs text-fg-secondary">
                <span>فصل {toFarsiDigits(Number(stage.phase))} · {stage.distroName}</span>
                <span>{searching ? toFarsiDigits(items.length) + " نتیجه" : count(items) + " درس"}</span>
              </div>
              <h2 className="mt-3 text-xl font-bold">{renderBidiText(stage.titleFa)}</h2>
              {!searching && <>
                <div className="mt-4 flex gap-1.5" aria-hidden>
                  {items.map(s => <span key={s.id} className={cn("h-1.5 flex-1 rounded-full",done(s) ? "bg-emerald-500" : s === next ? "bg-emerald-500/45" : "bg-hairline")} />)}
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-fg-secondary">{done(next) ? "مرور فصل" : "درس پیشنهادی"} · {toFarsiDigits(next.estimatedMinutes)} دقیقه</span>
                    <p className="text-sm font-semibold">{renderBidiText(cleanMissionTitle(next.titleFa))}</p>
                  </div>
                  <Link href={`/learn/${next.id}`} className="focus-ring-geist flex min-h-11 items-center justify-center gap-3 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-zinc-950 hover:bg-emerald-300 max-sm:w-full">
                    {done(next) ? "مرور درس" : mounted && completedSteps[next.id]?.length ? "ادامه تمرین" : "شروع درس"} <ArrowLeft size={17}/>
                  </Link>
                </div>
              </>}
            </header>
            <ol className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface">
              {items.map((s,i) => {
                const Icon = done(s) ? Check : MISSION_ICONS[s.id] ?? Terminal;
                const steps = mounted ? completedSteps[s.id]?.length ?? 0 : 0;
                return <li key={s.id}>
                  <Link href={`/learn/${s.id}`} className="focus-ring-geist group flex items-center gap-3 p-4 hover:bg-raised sm:gap-4 sm:p-5">
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", done(s) || s === next ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-canvas-alt text-fg-secondary")}><Icon size={20}/></span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="text-sm font-semibold leading-6"><span className="me-2 text-xs text-fg-muted">{toFarsiDigits(i+1)}.</span>{renderBidiText(cleanMissionTitle(s.titleFa))}</p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-fg-muted">
                        <span dir="ltr" className="font-mono">{s.taughtCommands.slice(0,4).join(" · ")}</span>
                        <span>· {toFarsiDigits(s.estimatedMinutes)} دقیقه</span>
                        {done(s) ? <span>تکمیل شده</span> : steps > 0 && <span>{toFarsiDigits(steps)} از {toFarsiDigits(s.steps.length)} تمرین</span>}
                      </div>
                    </div>
                    <ArrowLeft size={16} className="shrink-0 text-fg-muted transition-transform group-hover:-translate-x-1"/>
                  </Link>
                </li>;
              })}
            </ol>
          </section>;
        })}
      </div>
    </div>
  );
}
