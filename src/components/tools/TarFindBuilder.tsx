"use client";

import { useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { cn } from "@/lib/utils";

type Mode = "tar" | "find";
type TarAction = "create" | "extract" | "list";
type TarCompression = "gzip" | "xz" | "none";

export function TarFindBuilder() {
  const [mode, setMode] = useState<Mode>("tar");

  // tar state
  const [tarAction, setTarAction] = useState<TarAction>("create");
  const [compression, setCompression] = useState<TarCompression>("gzip");
  const [verbose, setVerbose] = useState(true);
  const [archiveName, setArchiveName] = useState("backup.tar.gz");
  const [tarTarget, setTarTarget] = useState("./project");

  // find state
  const [findPath, setFindPath] = useState(".");
  const [findType, setFindType] = useState<"all" | "f" | "d">("f");
  const [findName, setFindName] = useState("*.log");
  const [findSize, setFindSize] = useState<"" | "+10M" | "+100M" | "-1M">("+10M");
  const [findDays, setFindDays] = useState<"" | "-7" | "+30">("");
  const [findDelete, setFindDelete] = useState(false);

  // Build tar command
  const tarFlags = [
    tarAction === "create" ? "c" : tarAction === "extract" ? "x" : "t",
    compression === "gzip" ? "z" : compression === "xz" ? "J" : "",
    verbose ? "v" : "",
    "f",
  ].join("");

  const safeArchive = archiveName.trim() || "archive.tar.gz";
  const safeTarget = tarTarget.trim() || "./folder";
  const tarCmd =
    tarAction === "create"
      ? `tar -${tarFlags} ${safeArchive} ${safeTarget}`
      : `tar -${tarFlags} ${safeArchive}`;

  const tarSummaryFa =
    tarAction === "create"
      ? `ساخت فایل آرشیو ${safeArchive} از مسیر ${safeTarget}`
      : tarAction === "extract"
        ? `استخراج کامل فایل‌های داخل ${safeArchive} در مسیر فعلی`
        : `نمایش لیست فایل‌های داخل ${safeArchive} بدون استخراج`;

  // Build find command
  const findParts = ["find", findPath.trim() || "."];
  if (findType !== "all") findParts.push(`-type ${findType}`);
  if (findName.trim()) findParts.push(`-name "${findName.trim()}"`);
  if (findSize) findParts.push(`-size ${findSize}`);
  if (findDays) findParts.push(`-mtime ${findDays}`);
  if (findDelete) findParts.push("-delete");
  const findCmd = findParts.join(" ");

  const activeCommand = mode === "tar" ? tarCmd : findCmd;

  return (
    <div className="space-y-8">
      {/* Sub-mode Switcher (tar vs find) */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="inline-flex border border-hairline bg-canvas-alt p-1">
          <button
            type="button"
            onClick={() => setMode("tar")}
            className={cn(
              "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-4 font-mono text-xs transition-colors duration-150",
              mode === "tar"
                ? "bg-fg font-bold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            tar (آرشیو)
          </button>
          <button
            type="button"
            onClick={() => setMode("find")}
            className={cn(
              "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-4 font-mono text-xs transition-colors duration-150",
              mode === "find"
                ? "bg-fg font-bold text-canvas"
                : "text-fg-secondary hover:text-fg"
            )}
          >
            find (جستجو)
          </button>
        </div>

        {/* Live Hero Command */}
        <div
          dir="ltr"
          className="flex w-full max-w-2xl flex-wrap items-center justify-between gap-3 rounded-md border border-hairline bg-canvas-alt px-4 py-3.5"
        >
          <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-sm font-semibold text-fg sm:text-base">
            <span className="me-2 select-none text-fg-muted">$</span>
            {activeCommand}
          </code>
          <div dir="rtl">
            <CopyButton text={activeCommand} />
          </div>
        </div>

        {mode === "tar" && (
          <p className="text-xs text-fg-secondary">{tarSummaryFa}</p>
        )}
      </div>

      {/* Controls */}
      {mode === "tar" ? (
        <div className="mx-auto max-w-2xl divide-y divide-hairline border-y border-hairline">
          {/* Action */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">عملیات</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "create", label: "ساخت آرشیو (-c)" },
                  { id: "extract", label: "استخراج (-x)" },
                  { id: "list", label: "فهرست فایل‌ها (-t)" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTarAction(item.id)}
                  className={cn(
                    "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-3 text-xs transition-colors duration-150",
                    tarAction === item.id
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline text-fg-secondary hover:text-fg"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Compression */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">فشرده‌سازی</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "gzip", label: "gzip (.tar.gz)" },
                  { id: "xz", label: "xz (.tar.xz)" },
                  { id: "none", label: "بدون فشرده‌سازی (.tar)" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setCompression(item.id);
                    const ext =
                      item.id === "gzip"
                        ? ".tar.gz"
                        : item.id === "xz"
                          ? ".tar.xz"
                          : ".tar";
                    setArchiveName((prev) =>
                      prev.replace(/\.tar(\.gz|\.xz)?$/, ext)
                    );
                  }}
                  className={cn(
                    "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-3 text-xs transition-colors duration-150",
                    compression === item.id
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline text-fg-secondary hover:text-fg"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Verbose + Paths */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">
              نمایش جزئیات (-v)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={verbose}
              onClick={() => setVerbose((v) => !v)}
              className={cn(
                "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-4 text-xs transition-colors duration-150",
                verbose
                  ? "border-fg bg-fg font-semibold text-canvas"
                  : "border-hairline text-fg-secondary hover:text-fg"
              )}
            >
              {verbose ? "فعال" : "غیرفعال"}
            </button>
          </div>

          <div className="grid gap-4 py-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-fg-secondary">
                نام فایل آرشیو
              </span>
              <input
                type="text"
                dir="ltr"
                value={archiveName}
                onChange={(e) => setArchiveName(e.target.value)}
                className="focus-ring-geist h-9 w-full rounded-[2px] border border-hairline bg-surface px-3 font-mono text-xs text-fg"
              />
            </label>

            {tarAction === "create" && (
              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-fg-secondary">
                  پوشه یا فایل مبدأ
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={tarTarget}
                  onChange={(e) => setTarTarget(e.target.value)}
                  className="focus-ring-geist h-9 w-full rounded-[2px] border border-hairline bg-surface px-3 font-mono text-xs text-fg"
                />
              </label>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl divide-y divide-hairline border-y border-hairline">
          <div className="grid gap-4 py-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-fg-secondary">
                مسیر شروع جستجو
              </span>
              <input
                type="text"
                dir="ltr"
                value={findPath}
                onChange={(e) => setFindPath(e.target.value)}
                className="focus-ring-geist h-9 w-full rounded-[2px] border border-hairline bg-surface px-3 font-mono text-xs text-fg"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block text-xs font-medium text-fg-secondary">
                الگوی نام فایل (-name)
              </span>
              <input
                type="text"
                dir="ltr"
                value={findName}
                onChange={(e) => setFindName(e.target.value)}
                placeholder="*.log"
                className="focus-ring-geist h-9 w-full rounded-[2px] border border-hairline bg-surface px-3 font-mono text-xs text-fg"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">نوع مورد</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "همه" },
                  { id: "f", label: "فقط فایل (-type f)" },
                  { id: "d", label: "فقط پوشه (-type d)" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFindType(item.id)}
                  className={cn(
                    "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-3 text-xs transition-colors duration-150",
                    findType === item.id
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline text-fg-secondary hover:text-fg"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">فیلتر حجم</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "", label: "مهم نیست" },
                  { id: "+10M", label: "بیش از 10MB" },
                  { id: "+100M", label: "بیش از 100MB" },
                  { id: "-1M", label: "کمتر از 1MB" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id || "none"}
                  type="button"
                  onClick={() => setFindSize(item.id)}
                  className={cn(
                    "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-3 text-xs transition-colors duration-150",
                    findSize === item.id
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline text-fg-secondary hover:text-fg"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">زمان تغییر</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "", label: "مهم نیست" },
                  { id: "-7", label: "۷ روز اخیر (-mtime -7)" },
                  { id: "+30", label: "قدیمی‌تر از ۳۰ روز (+30)" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id || "any"}
                  type="button"
                  onClick={() => setFindDays(item.id)}
                  className={cn(
                    "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-3 text-xs transition-colors duration-150",
                    findDays === item.id
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline text-fg-secondary hover:text-fg"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <span className="text-sm font-semibold text-fg">
              حذف خودکار نتایج (-delete)
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={findDelete}
              onClick={() => setFindDelete((v) => !v)}
              className={cn(
                "focus-ring-geist h-8 cursor-pointer rounded-[2px] border px-4 text-xs transition-colors duration-150",
                findDelete
                  ? "border-rose-500 bg-rose-500/15 font-semibold text-rose-400"
                  : "border-hairline text-fg-secondary hover:text-fg"
              )}
            >
              {findDelete ? "فعال (احتیاط!)" : "غیرفعال"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
