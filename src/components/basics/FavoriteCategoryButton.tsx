"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { cn } from "@/lib/utils";

export interface FavoriteCategoryButtonProps {
  slug: string;
}

export function FavoriteCategoryButton({ slug }: FavoriteCategoryButtonProps) {
  const [mounted, setMounted] = useState(false);
  const bookmarkedCategories = useProgressStore((s) => s.bookmarkedCategories);
  const toggleBookmarkedCategory = useProgressStore(
    (s) => s.toggleBookmarkedCategory
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const isSaved = mounted && (bookmarkedCategories ?? []).includes(slug);

  return (
    <button
      type="button"
      onClick={() => toggleBookmarkedCategory(slug)}
      aria-pressed={isSaved}
      className={cn(
        "focus-ring-geist no-print inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[2px] border px-3 text-xs font-medium transition-colors duration-150",
        isSaved
          ? "border-fg bg-fg text-canvas"
          : "border-hairline bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
      )}
    >
      <Bookmark
        className={cn("h-3.5 w-3.5", isSaved && "fill-current")}
        strokeWidth={1.75}
      />
      <span>{isSaved ? "در علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی"}</span>
    </button>
  );
}
