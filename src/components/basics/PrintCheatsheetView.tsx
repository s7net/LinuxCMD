import type { CategoryDoc } from "@/types/schema";
import { TuxLogo } from "@/components/ui/TuxLogo";
import { renderBidiText } from "@/components/ui/Latin";
import { toFarsiDigits } from "@/lib/utils";

export interface PrintCheatsheetViewProps {
  category: CategoryDoc;
}

/**
 * Dedicated A4 print/PDF layout for Basics topic pages.
 * Hidden on screen (`hidden print:block`) and preserves the active site theme
 * (Dark or Light) via `print-color-adjust: exact`.
 */
export function PrintCheatsheetView({ category }: PrintCheatsheetViewProps) {
  const totalCommands = category.sections.reduce(
    (sum, sec) => sum + sec.items.length,
    0
  );

  return (
    <article
      dir="rtl"
      className="print-sheet hidden px-1 text-fg print:block"
    >
      {/* Branded A4 Masthead */}
      <header className="mb-5 border-b-2 border-fg pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] bg-fg text-canvas">
              <TuxLogo className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span dir="ltr" className="font-mono text-sm font-black tracking-tight text-fg">
                  LinuxCMD
                </span>
                <span className="text-[10px] text-fg-muted">·</span>
                <span className="text-[11px] font-medium text-fg-muted">
                  چیت‌شیت آموزشی لینوکس
                </span>
              </div>
              <h1 className="mt-0.5 text-xl font-black leading-tight text-fg">
                {category.titleFa}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end text-end">
            <div dir="ltr" className="text-start font-mono text-xs font-bold text-fg">
              {category.titleEn}
            </div>
            <div className="mt-0.5 text-[11px] text-fg-muted tabular-nums">
              {toFarsiDigits(category.sections.length)} بخش ·{" "}
              {toFarsiDigits(totalCommands)} دستور
            </div>
            <div
              dir="ltr"
              className="mt-0.5 text-start font-mono text-[10px] text-fg-muted"
            >
              linuxcmd.runs7.ir/basics/{category.slug}
            </div>
          </div>
        </div>

        <p className="mt-3 text-[11.5px] leading-[1.8] text-fg-secondary">
          {renderBidiText(category.summaryFa)}
        </p>
      </header>

      {/* A4 Sections & Clean 2-Column Command Rows */}
      <div className="space-y-5">
        {category.sections.map((section, secIdx) => (
          <section key={`${section.headingFa}-${secIdx}`} className="space-y-2">
            {/* Keep section heading attached to at least its first row */}
            <div className="print-keep-with-next flex items-center justify-between border-b border-hairline pb-1.5">
              <div className="flex items-center gap-2">
                <span
                  dir="ltr"
                  className="font-mono text-[10px] font-bold text-fg-muted tabular-nums"
                >
                  {String(secIdx + 1).padStart(2, "0")}
                </span>
                <h2 className="text-[13px] font-bold text-fg">
                  {renderBidiText(section.headingFa)}
                </h2>
              </div>
              <span className="text-[10px] text-fg-muted tabular-nums">
                {toFarsiDigits(section.items.length)} دستور
              </span>
            </div>

            <div className="divide-y divide-hairline border border-hairline">
              {section.items.map((item, itemIdx) => (
                <div
                  key={`${item.command}-${itemIdx}`}
                  className="print-avoid-break grid grid-cols-[1.1fr_1fr] items-center gap-4 bg-surface px-3 py-2"
                >
                  {/* Right side: Persian title & concise explanation */}
                  <div className="min-w-0 text-start">
                    <div className="text-[11px] font-semibold leading-[1.6] text-fg">
                      {renderBidiText(item.titleFa)}
                    </div>
                    {item.explanationFa &&
                      item.explanationFa.trim() !== item.titleFa.trim() && (
                        <p className="mt-0.5 text-[10px] leading-[1.6] text-fg-secondary">
                          {renderBidiText(item.explanationFa)}
                        </p>
                      )}
                  </div>

                  {/* Left side: Crisp LTR Monospace Command */}
                  <div dir="ltr" className="min-w-0 text-start">
                    <code className="block overflow-hidden break-all rounded-[3px] border border-hairline bg-canvas-alt px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.5] text-fg">
                      {item.command}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Branded A4 Footer */}
      <footer className="mt-6 flex items-center justify-between border-t border-hairline pt-3 text-[10px] text-fg-muted">
        <div className="flex items-center gap-1.5">
          <TuxLogo className="h-3.5 w-3.5 text-fg" />
          <span className="font-semibold text-fg">LinuxCMD</span>
          <span>— مرجع فارسی و تعاملی دستورات لینوکس</span>
        </div>
        <span dir="ltr" className="font-mono">
          https://linuxcmd.runs7.ir
        </span>
      </footer>
    </article>
  );
}
