// Single source of truth for the build-time Supabase credentials.
//
// Both scripts/generate-sitemap.ts and scripts/prerender.mjs need these. They
// used to resolve them independently, and disagreed: generate-sitemap.ts had a
// hardcoded fallback so it always reached the database and emitted all 194
// sitemap URLs, while prerender.mjs read process.env only and bailed silently
// when it came back empty. Plain Node never loads .env (only Vite does), so in
// practice the sitemap promised 166 product/category/blog URLs that the
// prerenderer never generated — and every one of them served the homepage.
//
// Keep both callers on this module so the two can never drift apart again.

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

// Minimal .env reader — avoids adding a dotenv dependency for two variables.
// Handles `KEY=value`, optional surrounding quotes, comments and blank lines.
function readDotEnv() {
  const out = {};
  const envPath = join(ROOT, ".env");
  if (!existsSync(envPath)) return out;
  for (const rawLine of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) out[key] = value;
  }
  return out;
}

export function resolveSupabaseCredentials() {
  // Real environment variables win — that is how CI should supply these.
  // .env is the local-development fallback.
  const fromFile = readDotEnv();
  const url = process.env.VITE_SUPABASE_URL || fromFile.VITE_SUPABASE_URL || "";
  const key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    fromFile.VITE_SUPABASE_PUBLISHABLE_KEY ||
    "";

  const source = process.env.VITE_SUPABASE_URL
    ? "environment"
    : fromFile.VITE_SUPABASE_URL
      ? ".env"
      : "none";

  return { url, key, source };
}
