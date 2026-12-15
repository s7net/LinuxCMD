import { cn } from "@/lib/utils";

export interface TuxLogoProps {
  className?: string;
}

/**
 * Minimalist monochrome rounded penguin head side-profile facing Northwest (up-left).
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
        d="M13.6 4.2c-3.7 0-6.75 2.45-7.45 5.8L2.6 8.85c-.45-.15-.75.35-.4.68l3.7 3.42c.55 3.65 3.7 6.85 7.7 6.85 4.3 0 7.75-3.5 7.75-7.8S17.9 4.2 13.6 4.2Zm-2.7 4.4a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm4.2 8.2c-2.05 0-3.75-1.15-4.35-2.85-.15-.45.3-.85.75-.65 1.1.48 2.35.72 3.6.72 1.2 0 2.3-.22 3.15-.65.45-.22.92.22.7.68-.75 1.65-2.1 2.75-3.85 2.75Z"
      />
    </svg>
  );
}
