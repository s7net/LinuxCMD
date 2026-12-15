"use client";

import { useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { renderBidiText } from "@/components/ui/Latin";
import { cn } from "@/lib/utils";

interface PkgManager {
  id: string;
  name: string;
  distrosFa: string;
  noteFa: string;
  install: (pkg: string) => string;
  remove: (pkg: string) => string;
  updateAll: string;
  search: (pkg: string) => string;
}

const PACKAGE_MANAGERS: PkgManager[] = [
  {
    id: "apt",
    name: "APT",
    distrosFa: "Ubuntu · Debian · Kali · Mint",
    noteFa: "محبوب‌ترین و پایدارترین مدیر بسته برای سرورها و کاربران تازه‌کار لینوکس.",
    install: (p) => `sudo apt install ${p}`,
    remove: (p) => `sudo apt remove ${p}`,
    updateAll: "sudo apt update && sudo apt upgrade",
    search: (p) => `apt search ${p}`,
  },
  {
    id: "dnf",
    name: "DNF",
    distrosFa: "Fedora · RHEL · AlmaLinux · Rocky",
    noteFa: "مدیر بسته مدرن خانواده Red Hat و فدورا (جایگزین سریع‌تر yum).",
    install: (p) => `sudo dnf install ${p}`,
    remove: (p) => `sudo dnf remove ${p}`,
    updateAll: "sudo dnf upgrade",
    search: (p) => `dnf search ${p}`,
  },
  {
    id: "pacman",
    name: "Pacman",
    distrosFa: "Arch Linux · Manjaro · EndeavourOS",
    noteFa: "فوق‌سریع با بسته‌های همیشه به‌روز (Rolling Release) و سینتکس کوتاه.",
    install: (p) => `sudo pacman -S ${p}`,
    remove: (p) => `sudo pacman -Rns ${p}`,
    updateAll: "sudo pacman -Syu",
    search: (p) => `pacman -Ss ${p}`,
  },
  {
    id: "apk",
    name: "APK",
    distrosFa: "Alpine Linux · Docker Containers",
    noteFa: "فوق‌العاده سبک و سریع؛ انتخاب استاندارد در ایمیج‌های کم‌حجم Docker.",
    install: (p) => `apk add --no-cache ${p}`,
    remove: (p) => `apk del ${p}`,
    updateAll: "apk update && apk upgrade",
    search: (p) => `apk search ${p}`,
  },
  {
    id: "zypper",
    name: "Zypper",
    distrosFa: "openSUSE · SLES",
    noteFa: "مدیر بسته قدرتمند خانواده openSUSE با حل هوشمند وابستگی‌ها.",
    install: (p) => `sudo zypper install ${p}`,
    remove: (p) => `sudo zypper remove ${p}`,
    updateAll: "sudo zypper refresh && sudo zypper update",
    search: (p) => `zypper search ${p}`,
  },
];

export interface PackageManagersGuideProps {
  compact?: boolean;
}

export function PackageManagersGuide({
  compact = false,
}: PackageManagersGuideProps) {
  const [activeId, setActiveId] = useState<string>("apt");
  const [pkgName, setPkgName] = useState<string>("nginx");

  const active =
    PACKAGE_MANAGERS.find((pm) => pm.id === activeId) ?? PACKAGE_MANAGERS[0]!;
  const safePkg = pkgName.trim() || "nginx";

  const rows = [
    { labelFa: "نصب برنامه", cmd: active.install(safePkg) },
    { labelFa: "حذف برنامه", cmd: active.remove(safePkg) },
    { labelFa: "به‌روزرسانی کل سیستم", cmd: active.updateAll },
    { labelFa: "جستجوی بسته", cmd: active.search(safePkg) },
  ];

  return (
    <div className="space-y-6">
      {/* Selector + Custom Package Input */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="انتخاب پکیج‌منیجر لینوکس"
          className="inline-flex flex-wrap gap-1 border border-hairline bg-canvas-alt p-1"
        >
          {PACKAGE_MANAGERS.map((pm) => {
            const isActive = pm.id === active.id;
            return (
              <button
                key={pm.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveId(pm.id)}
                dir="ltr"
                className={cn(
                  "focus-ring-geist h-8 cursor-pointer rounded-[2px] px-3.5 font-mono text-xs transition-colors duration-150",
                  isActive
                    ? "bg-fg font-bold text-canvas"
                    : "text-fg-secondary hover:text-fg"
                )}
              >
                {pm.name}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2">
          <span className="shrink-0 text-xs text-fg-muted">نام بسته:</span>
          <input
            type="text"
            dir="ltr"
            value={pkgName}
            onChange={(e) => setPkgName(e.target.value)}
            placeholder="nginx"
            spellCheck={false}
            className="focus-ring-geist h-9 w-36 rounded-[2px] border border-hairline bg-surface px-3 font-mono text-xs text-fg"
          />
        </label>
      </div>

      {/* Selected Distro Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-hairline bg-canvas-alt/60 px-4 py-3 text-xs">
        <span className="text-fg-secondary">
          {renderBidiText(active.noteFa)}
        </span>
        <span dir="ltr" className="font-mono text-[11px] text-fg-muted">
          {active.distrosFa}
        </span>
      </div>

      {/* Clean RTL Command Rows (Persian Right, Command Left) */}
      <div
        key={active.id}
        className="animate-fade-fast divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface"
      >
        {rows.map((row) => (
          <div
            key={row.labelFa}
            className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <span className="text-sm font-medium text-fg">{row.labelFa}</span>

            <div
              dir="ltr"
              className="flex shrink-0 items-center justify-between gap-2 rounded-md border border-hairline bg-canvas-alt px-3 py-1.5"
            >
              <code className="overflow-x-auto whitespace-nowrap font-mono text-xs font-medium text-fg">
                <span className="me-1.5 select-none text-fg-muted">$</span>
                {row.cmd}
              </code>
              <div dir="rtl">
                <CopyButton text={row.cmd} compact />
              </div>
            </div>
          </div>
        ))}
      </div>

      {!compact && (
        <p className="text-xs leading-[1.8] text-fg-muted">
          نکته: در لینوکس هر خانواده از توزیع‌ها مدیر بسته (Package Manager)
          مخصوص خودش را دارد که برنامه‌ها را امن و همراه با وابستگی‌ها از مخازن
          رسمی نصب و آپدیت می‌کند.
        </p>
      )}
    </div>
  );
}
