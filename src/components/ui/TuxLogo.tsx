import { cn } from "@/lib/utils";

export interface TuxLogoProps {
  className?: string;
}

/**
 * Minimalist monochrome penguin head side-profile facing Northwest (up-left).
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
      <g transform="translate(24, 0) scale(-1, 1)">
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M5.2 20.5c-.2-4.2.5-8.2 2.4-11.2C9.3 6.6 11.9 5 14.8 5.2c1.4.1 2.5.6 3.3 1.3l3.4-1c.4-.1.7.3.4.6l-2.6 3.1c.2.9.1 1.9-.3 2.8-.8 1.8-2.3 3-2.9 4.7-.4 1.2-.5 2.4-.5 3.8H5.2Zm8.9-12.1a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm-4.9 9.1c.2-2.7 1.3-4.6 3.4-5.7.5-.3.9.2.6.7-.9 1.5-1.3 3.1-1.3 5H9.2Z"
        />
      </g>
    </svg>
  );
}
