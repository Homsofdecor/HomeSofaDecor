// The catalogue was seeded with literal placeholder text in fields that were
// never filled in with a real value - not a design choice, a data-entry gap
// (see the 2026-09-22 product data-quality audit: all 71 products have an
// empty SKU, 42 have one of these phrases as their "dimensions" instead of an
// actual measurement). Treat them as absent everywhere: specs table, JSON-LD,
// and the buy-vs-quote decision below. A phrase that PREFIXES real data
// (e.g. "Approx 220 x 95 x 90 cm (custom sizes available)" or "Brown
// (customisable)") is left alone - there's real information in it, just a
// caveat attached, and stripping the caveat isn't ours to decide.
const PLACEHOLDER_PHRASES = new Set([
  'customisable', 'customizable', 'customised', 'customized',
  'custom sizes available', 'made to your exact specification',
]);

function normalize(value: string): string {
  return value
    .trim()
    .replace(/^\((.*)\)$/, '$1') // strip one matching pair of surrounding parens
    .trim()
    .replace(/\.$/, '') // strip a single trailing period
    .toLowerCase();
}

export function isPlaceholderSpec(value: unknown): boolean {
  if (value == null) return true;
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  return PLACEHOLDER_PHRASES.has(normalize(trimmed));
}

export function realSpec(value: unknown): string | null {
  if (isPlaceholderSpec(value)) return null;
  return String(value).trim();
}

/**
 * A product can only be sold as "exactly what's shown, at this price" (Buy
 * Now / Add to Cart) when its base configuration is actually fixed - real
 * dimensions on file. Everything else is genuinely made-to-order (the
 * catalogue's own "(customisable)" language says as much) and belongs in the
 * quote flow, where price and size get confirmed for that specific build.
 */
export function isFixedConfiguration(product: { dimensions?: unknown }): boolean {
  return realSpec(product.dimensions) !== null;
}
