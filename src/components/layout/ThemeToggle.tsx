"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";
import { cn } from "@/lib/utils";

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = !mounted || theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "تغییر به تم روشن" : "تغییر به تم تیره"}
      title={isDark ? "تغییر به تم روشن" : "تغییر به تم تیره"}
      className={cn(
        "focus-ring-geist inline-flex h-full w-12 cursor-pointer items-center justify-center text-fg-secondary transition-colors duration-150 hover:bg-raised hover:text-fg",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4" strokeWidth={1.6} />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={1.6} />
      )}
    </button>
  );
}
