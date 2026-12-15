"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import type { CommandDoc } from "@/types/schema";
import { CommandAnatomy } from "@/components/anatomy/CommandAnatomy";
import { CopyButton } from "@/components/ui/CopyButton";
import { Badge } from "@/components/ui/Badge";
import { renderBidiText } from "@/components/ui/Latin";
import { useProgressStore } from "@/store/useProgressStore";
import { cn } from "@/lib/utils";

export interface CommandDetailClientProps {
  command: CommandDoc;
  allCommands: CommandDoc[];
}

export function CommandDetailClient({
  command,
  allCommands,
}: CommandDetailClientProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const bookmarkedCommands = useProgressStore((s) => s.bookmarkedCommands);
  const learnedCommands = useProgressStore((s) => s.learnedCommands);
  const toggleBookmark = useProgressStore((s) => s.toggleBookmark);
  const toggleLearnedCommand = useProgressStore((s) => s.toggleLearnedCommand);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isBookmarked = mounted && bookmarkedCommands.includes(command.name);
  const isLearned = mounted && learnedCommands.includes(command.name);

  const existingRelated = command.relatedCommands.filter((rel) =>
    allCommands.some((c) => c.name === rel)
  );

  function handleTryInTerminal(cmd: string) {
    router.push(`/playground?cmd=${encodeURIComponent(cmd)}`);
  }

  return (
    <div className="space-y-8">
      {/* Header Card */}
      <div className="space-y-5 rounded-[16px] border border-hairline bg-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 dir="ltr" className="font-mono text-3xl font-medium text-fg">
                {command.name}
              </h1>
              {command.dangerLevel === "safe" && (
                <Badge variant="emerald">ایمن</Badge>
              )}
              {command.dangerLevel === "caution" && (
                <Badge variant="amber">نیاز به دقت</Badge>
              )}
              {command.dangerLevel === "dangerous" && (
                <Badge variant="rose">دستور حساس</Badge>
              )}
            </div>
            <p className="text-base font-medium leading-[1.7] text-fg">
              {renderBidiText(command.tldrFa)}
            </p>
          </div>

          {/* Bookmark & Learned Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(command.name)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border px-3.5 text-xs font-medium transition-colors duration-150",
                isBookmarked
                  ? "border-accent/50 bg-raised text-fg"
                  : "border-hairline bg-surface text-fg-secondary hover:bg-raised hover:text-fg"
              )}
            >
              <Bookmark
                className={cn("h-4 w-4 text-fg-muted", isBookmarked && "text-accent")}
                strokeWidth={1.5}
              />
              <span>{isBookmarked ? "نشان‌شده" : "نشان کردن"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleLearnedCommand(command.name, 15)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border px-3.5 text-xs font-medium transition-[background-color,opacity,transform] duration-150 active:scale-[0.98]",
                isLearned
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-transparent bg-fg text-canvas hover:opacity-90"
              )}
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
              <span>{isLearned ? "یاد گرفتم" : "ثبت به‌عنوان یادگرفته‌شده"}</span>
            </button>
          </div>
        </div>

        {/* Conceptual Persian Description */}
        <p className="max-w-[65ch] text-sm leading-[1.9] text-fg-secondary">
          {renderBidiText(command.descriptionFa)}
        </p>

        {/* Syntax Box (Explicit LTR so >_ sits on the LEFT of the command) */}
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-hairline bg-canvas-alt px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-2.5 overflow-x-auto">
            <Terminal
              className="h-4 w-4 shrink-0 text-geist-green"
              strokeWidth={1.5}
            />
            <code className="font-mono text-sm text-fg">{command.syntax}</code>
          </div>
          <div dir="rtl">
            <CopyButton text={command.syntax} />
          </div>
        </div>

        {/* Danger Warning */}
        {command.dangerLevel !== "safe" && command.dangerNoteFa && (
          <div
            className={cn(
              "flex items-start gap-3 rounded-[10px] border border-hairline border-s-2 bg-raised/60 p-4 text-sm leading-[1.7] text-fg-secondary",
              command.dangerLevel === "dangerous"
                ? "border-s-[#e5484d]"
                : "border-s-amber-400"
            )}
          >
            {command.dangerLevel === "dangerous" ? (
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0 text-[#e5484d]"
                strokeWidth={1.5}
              />
            ) : (
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                strokeWidth={1.5}
              />
            )}
            <div>
              <span className="font-medium text-fg">هشدار ایمنی: </span>
              {renderBidiText(command.dangerNoteFa)}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Examples with CommandAnatomy */}
      <section className="space-y-4">
        <h2 className="text-xl font-medium text-fg">
          مثال‌های کاربردی با کالبدشکافی بصری
        </h2>

        <div className="space-y-5">
          {command.examples.map((ex) => (
            <div
              key={ex.id}
              className="space-y-4 rounded-[16px] border border-hairline bg-surface p-5"
            >
              <div>
                <h3 className="text-base font-semibold leading-[1.5] text-fg">
                  {renderBidiText(ex.titleFa)}
                </h3>
                <p className="mt-1 max-w-[65ch] text-sm leading-[1.8] text-fg-secondary">
                  {renderBidiText(ex.scenarioFa)}
                </p>
              </div>

              <CommandAnatomy
                tokens={ex.tokens}
                command={ex.code}
                commands={allCommands}
                onTryInTerminal={
                  ex.tryInPlaygroundCmd
                    ? () => handleTryInTerminal(ex.tryInPlaygroundCmd ?? ex.code)
                    : handleTryInTerminal
                }
              />

              {ex.outputSample && (
                <div className="rounded-[8px] border border-hairline bg-canvas-alt p-4">
                  <div className="mb-2 text-xs text-fg-muted">
                    نمونه خروجی ترمینال
                  </div>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto font-mono text-xs leading-6 text-fg-secondary"
                  >
                    {ex.outputSample}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Flags Table */}
      {command.flags.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-medium text-fg">فلگ‌ها و سوییچ‌های مهم</h2>

          <div className="overflow-hidden rounded-[12px] border border-hairline bg-surface">
            <div className="divide-y divide-hairline">
              {command.flags.map((flagItem) => (
                <div
                  key={flagItem.flag}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-start">
                    <p className="text-sm leading-[1.8] text-fg-secondary">
                      {renderBidiText(flagItem.descriptionFa)}
                    </p>
                    {flagItem.isCommon && (
                      <Badge variant="emerald">پرکاربرد</Badge>
                    )}
                  </div>
                  <code
                    dir="ltr"
                    style={{ unicodeBidi: "isolate" }}
                    className="w-fit shrink-0 rounded-md border border-hairline bg-canvas-alt px-2.5 py-1 font-mono text-xs font-medium text-fg"
                  >
                    {flagItem.flag}
                    {flagItem.argHint ? ` ${flagItem.argHint}` : ""}
                  </code>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Commands */}
      {existingRelated.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium text-fg">دستورات مرتبط</h2>
          <div className="flex flex-wrap gap-2">
            {existingRelated.map((rel) => (
              <Link
                key={rel}
                href={`/commands/${rel}`}
                dir="ltr"
                className="inline-flex h-9 items-center rounded-[8px] border border-hairline bg-surface px-4 font-mono text-sm font-medium text-fg transition-colors duration-150 hover:bg-raised"
              >
                {rel}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
