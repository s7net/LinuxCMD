import { cn } from "@/lib/utils";

export interface TuxLogoProps {
  className?: string;
}

/**
 * Minimalist monochrome Linux Tux penguin logo mark.
 * Uses currentColor so it renders crisp white in dark mode and crisp black in light mode.
 */
export function TuxLogo({ className }: TuxLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-5 shrink-0", className)}
    >
      {/* Classic Tux Penguin Silhouette with clean negative-space belly & eyes */}
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.25C9.1 2.25 7.2 4.35 7.2 7.25c0 1.25.25 2.15-.45 3.15C5.6 12.05 4.4 13.9 4.4 16.1c0 2.05 1.15 3.55 2.75 4.25-.4.35-.65.8-.65 1.25 0 .65.75 1.15 2.1 1.15 1.15 0 2.15-.35 2.75-.8.2.02.42.05.65.05s.45-.03.65-.05c.6.45 1.6.8 2.75.8 1.35 0 2.1-.5 2.1-1.15 0-.45-.25-.9-.65-1.25 1.6-.7 2.75-2.2 2.75-4.25 0-2.2-1.2-4.05-2.35-5.7-.7-1-.45-1.9-.45-3.15 0-2.9-1.9-5-4.8-5Zm-1.55 4.6a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9Zm3.1 0a.95.95 0 1 0 0 1.9.95.95 0 0 0 0-1.9ZM12 9.45c-.95 0-1.65.45-1.65.85 0 .45.8.95 1.65.95s1.65-.5 1.65-.95c0-.4-.7-.85-1.65-.85Zm0 2.85c-2.25 0-3.75 1.95-3.75 4.35 0 1.95 1.35 3.35 3.75 3.35s3.75-1.4 3.75-3.35c0-2.4-1.5-4.35-3.75-4.35Z"
      />
    </svg>
  );
}
