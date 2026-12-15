import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="مسیر صفحه" className={cn("text-sm", className)}>
      <ol className="flex flex-wrap items-center gap-1.5 text-fg-muted">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <ChevronLeft
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-fg-muted/70"
                  strokeWidth={1.75}
                />
              )}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="focus-ring-geist rounded-md px-1 py-0.5 text-fg-secondary transition-colors duration-150 hover:text-fg"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className="px-1 py-0.5 font-medium text-fg"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
