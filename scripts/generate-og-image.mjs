#!/usr/bin/env node
// Build public/og-image.jpg - the default Open Graph / Twitter card image.
//
// src/components/SEOHead.tsx has always pointed og:image and twitter:image at
// https://homsofadecor.com/og-image.jpg, but the file never existed and
// returned 404. Every page that didn't pass an explicit ogImage shipped a
// broken social preview, so WhatsApp / Facebook / X shares rendered blank.
//
// Generated rather than committed as a binary so it stays in sync with the
// hero art and can be regenerated after a rebrand.

import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd(), "public");
const SOURCE = path.join(ROOT, "hero", "hero-curved-sectional.jpg");
const OUT = path.join(ROOT, "og-image.jpg");

// Facebook, X, LinkedIn and WhatsApp all render 1200x630 (1.91:1).
const WIDTH = 1200;
const HEIGHT = 630;

if (!existsSync(SOURCE)) {
  console.error(`[og-image] source missing: ${SOURCE}`);
  process.exit(1);
}

// Scrim + wordmark. Kept as SVG so the text stays crisp and no font file has to
// be embedded - these are the same families index.html loads.
const overlay = Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%"   stop-color="#0d1a12" stop-opacity="0.94"/>
      <stop offset="55%"  stop-color="#0d1a12" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#0d1a12" stop-opacity="0.15"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#scrim)"/>
  <text x="72" y="404"
        font-family="Playfair Display, Georgia, serif"
        font-size="76" font-weight="700" fill="#ffffff"
        letter-spacing="1">HOMSOFADECOR</text>
  <text x="72" y="462"
        font-family="Inter, Helvetica, Arial, sans-serif"
        font-size="31" font-weight="500" fill="#e2c48f">Custom Sofas &amp; Upholstery - HBR Layout, Bengaluru</text>
  <rect x="72" y="500" width="86" height="4" rx="2" fill="#d1913c"/>
  <text x="72" y="556"
        font-family="Inter, Helvetica, Arial, sans-serif"
        font-size="25" font-weight="400" fill="#cfd8d1">Made to order · Free delivery in Bengaluru</text>
</svg>
`);

const result = await sharp(SOURCE)
  .resize(WIDTH, HEIGHT, { fit: "cover", position: "attention" })
  .composite([{ input: overlay, top: 0, left: 0 }])
  .jpeg({ quality: 84, progressive: true, mozjpeg: true })
  .toFile(OUT);

console.log(
  `[og-image] wrote public/og-image.jpg (${WIDTH}x${HEIGHT}, ${Math.round(result.size / 1024)} KB)`
);
