import { cn } from "@/lib/utils";

export interface TuxLogoProps {
  className?: string;
}

/**
 * Minimalist monochrome Linux Tux penguin head mark.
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
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5C6.75 2.5 2.75 6.4 2.75 11.75c0 4.85 3.6 9.75 9.25 9.75s9.25-4.9 9.25-9.75C21.25 6.4 17.25 2.5 12 2.5ZM8.5 8.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM12 13.4c-1.85 0-3.35.9-3.35 1.75 0 .95 1.55 2.45 3.35 2.45s3.35-1.5 3.35-2.45c0-.85-1.5-1.75-3.35-1.75Z"
      />
      <circle cx="8.85" cy="10.5" r="0.85" fill="currentColor" />
      <circle cx="15.15" cy="10.5" r="0.85" fill="currentColor" />
    </svg>
  );
}
