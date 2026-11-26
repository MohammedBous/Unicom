/**
 * lib/utils.ts
 *
 * Shared, pure utility functions with no side-effects.
 *
 * Keep this file lean. Only add functions that are genuinely reusable across
 * multiple modules. Do not import server-only dependencies here — this file
 * may be imported by both server and client code.
 */

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS class names intelligently.
 * Uses clsx for conditional classes and tailwind-merge to resolve conflicts.
 *
 * @example
 * cn("px-4 py-2", condition && "bg-blue-500", "px-8")
 * // → "py-2 bg-blue-500 px-8"  (px-4 is overridden by px-8)
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format a price in the smallest currency unit (e.g. cents) to a
 * human-readable string.
 *
 * @param amountInCents - Price in smallest currency unit
 * @param currencyCode - ISO 4217 currency code (default: "EUR")
 * @param locale - BCP 47 locale string (default: "fr-FR")
 */
export function formatPrice(
  amountInCents: number,
  currencyCode = "EUR",
  locale = "fr-FR",
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 2,
  }).format(amountInCents / 100);
}

/**
 * Truncate a string to a maximum length, appending an ellipsis if truncated.
 */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 1) + "…";
}

/**
 * Type-safe exhaustiveness check for discriminated unions.
 * Place at the end of switch/if-else chains to get a compile error if a
 * case is not handled.
 */
export function assertNever(value: never): never {
  throw new Error(`Unhandled discriminated union member: ${JSON.stringify(value)}`);
}

/**
 * Convert a string to a URL-safe lowercase slug.
 */
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .trim()
    .replace(/\s+/g, "-") // replace spaces with -
    .replace(/[^\w-]+/g, "") // remove all non-word chars
    .replace(/--+/g, "-") // replace multiple - with single -
    .replace(/^-+/, "") // trim - from start
    .replace(/-+$/, ""); // trim - from end
}


