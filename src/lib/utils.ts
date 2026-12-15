import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

/**
 * Converts Western digits (0-9) to Persian digits (۰-۹) for Persian prose & UI counters.
 * Never apply inside code blocks or terminal commands.
 */
export function toFarsiDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

/** Alias kept for backward compatibility across existing components */
export const toPersianDigits = toFarsiDigits;
