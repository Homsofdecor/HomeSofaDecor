const DASH_ENTITIES = /&(?:mdash|ndash|#8212|#8211|#x2014|#x2013);/gi;
const DASH_CHARS = /[\u{2013}\u{2014}]/gu;

/**
 * Site style rule: no em or en dashes in visitor-facing text, plain hyphens
 * only. Copy written in code was cleaned at the source; this covers text that
 * lives in the database (product, category and blog copy, including posts the
 * blog automation publishes later), which can't be edited from the codebase.
 * Apply wherever such text is rendered or used for meta tags and JSON-LD.
 */
export function plainDashes(text: string): string;
export function plainDashes(text: string | null | undefined): string | null | undefined;
export function plainDashes(text: string | null | undefined): string | null | undefined {
  if (!text) return text;
  return text.replace(DASH_ENTITIES, '-').replace(DASH_CHARS, '-');
}
