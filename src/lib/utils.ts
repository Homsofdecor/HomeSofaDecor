import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Convert any string into a URL-safe slug.
 * Mirrors the Postgres `public.slugify()` function so client and DB agree.
 *   - lowercase
 *   - replace non-alphanumeric runs with a single hyphen
 *   - trim leading/trailing hyphens
 */
export function slugify(input: string): string {
  return (input ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Returns true only if `slug` is lowercase, hyphen-separated, no leading/trailing/double hyphens. */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
