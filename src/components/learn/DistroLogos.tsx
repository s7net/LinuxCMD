import type { SVGProps } from "react";

export type DistroId =
  | "mint"
  | "ubuntu"
  | "fedora"
  | "debian"
  | "opensuse"
  | "alpine"
  | "arch"
  | "gentoo"
  | "nixos"
  | "lfs";

export const DISTRO_COLORS: Record<DistroId, string> = {
  mint: "#52b74a",
  ubuntu: "#e95420",
  fedora: "#3c6eb4",
  debian: "#d70a53",
  opensuse: "#73ba25",
  alpine: "#0d8abc",
  arch: "#1793d1",
  gentoo: "#8b6fd6",
  nixos: "#5277c3",
  lfs: "#e5a50a",
};

export interface DistroLogoProps extends SVGProps<SVGSVGElement> {
  distro: DistroId;
}

/**
 * Monochrome, crisp geometric SVG emblems for 8 Linux distributions
 * ordered from beginner-friendly (Mint) to advanced (Gentoo).
 */
export function DistroLogo({ distro, className, ...props }: DistroLogoProps) {
  switch (distro) {
    case "mint":
      // Linux Mint: leaf/rounded shield with stylized "lm" lines
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M4 5.5C4 4.67 4.67 4 5.5 4H13.5C17.64 4 21 7.36 21 11.5V14.5C21 17.54 18.54 20 15.5 20H11.5C7.36 20 4 16.64 4 12.5V5.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M8.2 8.2V14.2C8.2 15.3 9.1 16.2 10.2 16.2H15.2C16.3 16.2 17.2 15.3 17.2 14.2V11.8C17.2 10.7 16.3 9.8 15.2 9.8C14.1 9.8 13.4 10.5 13.4 11.5V14"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 14V11.5C11 10.5 11.6 9.8 12.4 9.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case "ubuntu":
      // Ubuntu: Circle of Friends (3 outer dots + segmented ring)
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <circle cx="5.2" cy="12" r="2.1" fill="currentColor" />
          <circle cx="15.8" cy="5.9" r="2.1" fill="currentColor" />
          <circle cx="15.8" cy="18.1" r="2.1" fill="currentColor" />
          <path
            d="M7.5 8.5A6.2 6.2 0 0 1 13.2 5.9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M17.8 8.7A6.2 6.2 0 0 1 17.8 15.3"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13.2 18.1A6.2 6.2 0 0 1 7.5 15.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "fedora":
      // Fedora: Rounded teardrop speech-bubble with infinity-like "f"
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M12 3.2C7.14 3.2 3.2 7.14 3.2 12V18.2C3.2 19.64 4.36 20.8 5.8 20.8H12C16.86 20.8 20.8 16.86 20.8 12C20.8 7.14 16.86 3.2 12 3.2Z"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <path
            d="M14.8 9.2A2 2 0 1 0 12.8 11.2V14.8A2 2 0 1 1 10.8 12.8H14.5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "debian":
      // Debian: Iconic open spiral swirl
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M13.4 13.6C12.1 14.3 10.4 13.6 10.2 12.1C10 10.4 11.5 9.1 13.2 9.4C15.4 9.8 16.7 12.2 16 14.4C15.1 17.2 11.8 18.7 9 17.5C5.6 16.1 4.2 12 5.7 8.6C7.3 5 11.7 3.4 15.4 5C18.5 6.3 20.1 9.5 19.6 12.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "opensuse":
      // openSUSE: Stylized minimalist chameleon profile in circle
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <circle
            cx="12"
            cy="12"
            r="8.8"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M6.8 14.5C7.6 11.4 10.2 9.2 13.8 9.2C16.1 9.2 17.6 10.3 18.2 12.1L15.4 12.6C14.8 14.2 13.3 15.2 11.4 15.2H8.4"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="14.4" cy="11.2" r="1.05" fill="currentColor" />
        </svg>
      );

    case "alpine":
      // Alpine Linux: Sharp twin alpine peaks inside angular diamond
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M12 2.8L21.2 12L12 21.2L2.8 12L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M6.2 14.8L10.3 9.2L13.6 13.6L15.6 11.1L18.2 14.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "arch":
      // Arch Linux: Iconic sharp triangular A-peak with curved bottom cutout
      return (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path d="M12 2.6C10.9 5.3 10.1 7.1 8.9 9.5C9.7 10.3 10.6 11.1 12 11.9C10.5 11.3 9.4 10.7 8.4 10.1C6.8 13.4 4.8 17.3 3.2 20.8C6 19.2 8.4 18.3 10.6 18.1C10.5 17.6 10.4 17 10.4 16.4C10.4 14.9 11.1 13.7 12 13.7C12.9 13.7 13.6 14.9 13.6 16.4C13.6 17 13.5 17.6 13.4 18.1C15.6 18.3 18 19.2 20.8 20.8C17.8 15 15.1 9.5 12 2.6Z" />
        </svg>
      );

    case "gentoo":
      // Gentoo: Iconic tilted stylized "g" shell emblem
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M5.2 16.8C4.1 15.3 4.8 12.7 7.1 10.6L10.4 7.7C12.6 5.8 15.5 5.2 17.4 6.5C19.6 8 19.6 11.2 17.4 13.6L13.5 17.6C11.1 19.8 7 19.3 5.2 16.8Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="12.6"
            cy="11.6"
            rx="2.3"
            ry="1.5"
            transform="rotate(-24 12.6 11.6)"
            fill="currentColor"
          />
        </svg>
      );

    case "nixos":
      // NixOS: Iconic hexagonal snowflake / interlocking lambdas
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <path
            d="M12 3.2L12 8.2M12 15.8L12 20.8M4.4 7.6L8.7 10.1M15.3 13.9L19.6 16.4M19.6 7.6L15.3 10.1M8.7 13.9L4.4 16.4"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <polygon
            points="12,8.2 15.3,10.1 15.3,13.9 12,15.8 8.7,13.9 8.7,10.1"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M9.8 4.4L12 5.8L14.2 4.4M9.8 19.6L12 18.2L14.2 19.6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "lfs":
      // Linux From Scratch: Minimalist kernel-core hexagon with terminal prompt ">_"
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={className}
          {...props}
        >
          <polygon
            points="12,2.8 20,7.4 20,16.6 12,21.2 4,16.6 4,7.4"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M8.4 9.6L11.4 12L8.4 14.4"
            stroke="currentColor"
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.8 14.4H16"
            stroke="currentColor"
            strokeWidth="1.95"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
