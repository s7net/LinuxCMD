import type { CategoryDoc } from "@/types/schema";
import { getCategoryIcon } from "@/lib/icon-map";
import { toFarsiDigits } from "@/lib/utils";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { DifficultyBadge } from "@/components/ui/DifficultyBadge";
import { Latin, renderBidiText } from "@/components/ui/Latin";
import { PrintCheatsheetButton } from "@/components/basics/PrintCheatsheetButton";
import { FavoriteCategoryButton } from "@/components/basics/FavoriteCategoryButton";

export interface PageHeaderProps {
  category: CategoryDoc;
}

export function PageHeader({ category }: PageHeaderProps) {
  const Icon = getCategoryIcon(category.icon, category.slug);
  const totalCommands = category.sections.reduce(
    (sum, sec) => sum + sec.items.length,
    0
  );

  return (
    <header className="space-y-4 border-b border-hairline pb-6">
      <Breadcrumb
        items={[
          { label: "موضوعات", href: "/basics" },
          { label: category.titleFa },
        ]}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hairline bg-canvas-alt text-fg-secondary">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </span>

          <h1 className="text-2xl font-bold leading-[1.4] text-fg sm:text-3xl">
            {category.titleFa}
          </h1>

          <DifficultyBadge level={category.difficulty} />
        </div>

        <p className="max-w-[65ch] text-sm leading-[1.85] text-fg-secondary sm:text-[15px]">
          {renderBidiText(category.summaryFa)}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-fg-muted">
            <Latin mono>{category.titleEn}</Latin>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {toFarsiDigits(category.sections.length)} بخش
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {toFarsiDigits(totalCommands)} دستور
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <FavoriteCategoryButton slug={category.slug} />
            <PrintCheatsheetButton />
          </div>
        </div>
      </div>
    </header>
  );
}
