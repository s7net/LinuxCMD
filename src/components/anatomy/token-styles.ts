import type { TokenRole } from "@/types/schema";

export interface TokenRoleStyle {
  labelFa: string;
  textColor: string;
  activeBg: string;
  activeBorder: string;
  dotColor: string;
  badgeClass: string;
}

export const TOKEN_ROLE_STYLES: Record<TokenRole, TokenRoleStyle> = {
  command: {
    labelFa: "دستور اصلی",
    textColor: "text-blue-700 dark:text-sky-400",
    activeBg: "bg-blue-500/10 dark:bg-sky-400/15",
    activeBorder: "border-blue-600 dark:border-sky-400",
    dotColor: "bg-blue-600 dark:bg-sky-400",
    badgeClass: "bg-blue-500/10 text-blue-700 dark:text-sky-300",
  },
  subcommand: {
    labelFa: "زیردستور",
    textColor: "text-teal-700 dark:text-teal-400",
    activeBg: "bg-teal-500/10 dark:bg-teal-400/15",
    activeBorder: "border-teal-600 dark:border-teal-400",
    dotColor: "bg-teal-600 dark:bg-teal-400",
    badgeClass: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
  },
  flag: {
    labelFa: "فلگ / سوییچ",
    textColor: "text-amber-700 dark:text-amber-400",
    activeBg: "bg-amber-500/10 dark:bg-amber-400/15",
    activeBorder: "border-amber-600 dark:border-amber-400",
    dotColor: "bg-amber-600 dark:bg-amber-400",
    badgeClass: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  argument: {
    labelFa: "آرگومان / مسیر",
    textColor: "text-emerald-700 dark:text-emerald-400",
    activeBg: "bg-emerald-500/10 dark:bg-emerald-400/15",
    activeBorder: "border-emerald-600 dark:border-emerald-400",
    dotColor: "bg-emerald-600 dark:bg-emerald-400",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  operator: {
    labelFa: "عملگر شل",
    textColor: "text-violet-700 dark:text-violet-400",
    activeBg: "bg-violet-500/10 dark:bg-violet-400/15",
    activeBorder: "border-violet-600 dark:border-violet-400",
    dotColor: "bg-violet-600 dark:bg-violet-400",
    badgeClass: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  sudo: {
    labelFa: "دسترسی مدیر",
    textColor: "text-rose-700 dark:text-rose-400",
    activeBg: "bg-rose-500/10 dark:bg-rose-400/15",
    activeBorder: "border-rose-600 dark:border-rose-400",
    dotColor: "bg-rose-600 dark:bg-rose-400",
    badgeClass: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};
