// Hero images, self-hosted under public/hero/.
//
// These used to be referenced through Lovable's `@/assets/*.asset.json` files,
// which resolve to a `/__l5e/assets-v1/...` CDN URL. That path matched none of
// OptimizedImage's transform branches, so the hero - the homepage LCP element -
// was served as a single 1920x1080 JPEG (79 KB) to every device, with no AVIF,
// no WebP and no responsive variants, while optimized copies sat unused in
// public/hero/.
//
// Pointing at public/hero/*.jpg puts them through scripts/optimize-images.mjs
// (which already targets the `hero` directory at 800/1200/1600w) and through
// OptimizedImage's local branch, which emits <picture> with AVIF -> WebP -> JPG
// and a proper srcset. Mobile drops from ~79 KB to ~11 KB on the LCP element.
//
// Keep these paths in sync with the LCP preload in src/app/layout.tsx.

export const HERO_PREMIUM_LIVING = '/hero/hero-premium-living.jpg';
export const HERO_CURVED_SECTIONAL = '/hero/hero-curved-sectional.jpg';
export const HERO_LIVING_ROOM = '/hero/hero-living-room.jpg';
export const HERO_TERRACOTTA = '/hero/hero-terracotta.jpg';
