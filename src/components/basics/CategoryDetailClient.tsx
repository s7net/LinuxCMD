"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { CategoryDoc, CommandDoc } from "@/types/schema";
import { CommandRow } from "@/components/basics/CommandRow";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

export interface CategoryDetailClientProps {
  category: CategoryDoc;
  commands: CommandDoc[];
}

/**
 * Strips trailing English parentheticals like "(Coding Agents)" for the compact
 * sidebar TOC so RTL labels stay clean and never clip mid-English-word.
 */
function formatTocHeading(heading: string): string {
  const stripped = heading.replace(/\s*\([^)]*[A-Za-z][^)]*\)\s*$/g, "").trim();
  return stripped.length > 0 ? stripped : heading;
}

export function CategoryDetailClient({
  category,
  commands,
}: CategoryDetailClientProps) {
  const router = useRouter();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [filterQuery, setFilterQuery] = useState("");
  const [activeSection, setActiveSection] = useState<number>(0);

  const filteredSections = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return category.sections;
    return category.sections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter(
          (item) =>
            item.titleFa.toLowerCase().includes(q) ||
            item.command.toLowerCase().includes(q) ||
            item.explanationFa.toLowerCase().includes(q)
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [category.sections, filterQuery]);

  useEffect(() => {
    if (typeof window === "undefined" || category.sections.length === 0) return;

    const elements = category.sections
      .map((_, idx) => document.getElementById(`section-${idx}`))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          const id = visible.target.id;
          const idx = Number(id.replace("section-", ""));
          if (!Number.isNaN(idx)) {
            setActiveSection(idx);
          }
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [category.sections, filterQuery]);

  function handleTry(cmd: string) {
    router.push(`/playground?cmd=${encodeURIComponent(cmd)}`);
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[240px_1fr]">
      {/* Sticky Sidebar Table of Contents (Desktop) */}
      <aside className="hidden lg:sticky lg:top-24 lg:block">
        <div className="space-y-3">
          <div className="text-xs font-semibold text-fg">فهرست بخش‌ها</div>
          <nav
            aria-label="فهرست بخش‌های صفحه"
            className="max-h-[calc(100vh-8rem)] space-y-0.5 overflow-y-auto border-s border-hairline"
          >
            {category.sections.map((sec, idx) => {
              const isActive = activeSection === idx;
              const shortLabel = formatTocHeading(sec.headingFa);
              return (
                <a
                  key={`${sec.headingFa}-${idx}`}
                  href={`#section-${idx}`}
                  title={sec.headingFa}
                  onClick={() => setActiveSection(idx)}
                  className={cn(
                    "focus-ring-geist -ms-px flex items-start justify-between gap-3 border-s-2 py-1.5 ps-3 pe-2 text-[13px] leading-[1.6] transition-colors duration-150",
                    isActive
                      ? "border-fg font-semibold text-fg"
                      : "border-transparent text-fg-secondary hover:border-hairline-strong hover:text-fg"
                  )}
                >
                  <span className="min-w-0 flex-1 text-start">
                    {renderBidiText(shortLabel)}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 shrink-0 text-[11px] tabular-nums",
                      isActive ? "font-semibold text-fg" : "text-fg-muted"
                    )}
                  >
                    {toFarsiDigits(sec.items.length)}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Clean Command List Column */}
      <div className="min-w-0 space-y-8">
        {/* Lightweight In-Page Filter */}
        <div className="relative max-w-sm">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="جستجو در دستورات این صفحه"
            aria-label="جستجو در دستورات این صفحه"
            className="focus-ring-geist h-9 w-full rounded-lg border border-hairline bg-surface ps-9 pe-3 text-sm text-fg placeholder:text-fg-muted"
          />
        </div>

        {filteredSections.length === 0 ? (
          <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-fg-muted">
            دستوری مطابق با «{filterQuery}» پیدا نشد
          </div>
        ) : (
          <div className="space-y-10">
            {filteredSections.map((section, sIdx) => (
              <section
                key={`${section.headingFa}-${sIdx}`}
                id={`section-${sIdx}`}
                className="scroll-mt-24 space-y-3"
              >
                <div className="space-y-1">
                  <h2 className="text-lg font-bold leading-[1.4] text-fg">
                    {renderBidiText(section.headingFa)}
                  </h2>
                  {section.tipFa && (
                    <p className="max-w-[65ch] text-xs leading-[1.8] text-fg-muted">
                      {renderBidiText(section.tipFa)}
                    </p>
                  )}
                </div>

                <div className="divide-y divide-hairline overflow-hidden rounded-xl border border-hairline bg-surface">
                  {section.items.map((item, iIdx) => {
                    const key = `${section.headingFa}-${iIdx}`;
                    return (
                      <CommandRow
                        key={key}
                        item={item}
                        isOpen={openKey === key}
                        onToggle={() => setOpenKey(openKey === key ? null : key)}
                        commands={commands}
                        onTryInTerminal={handleTry}
                      />
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
