#!/usr/bin/env node
// Generate AVIF + WebP variants (and responsive widths) for raster images
// under public/. Idempotent: skips outputs already newer than the source.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(process.cwd(), 'public');

// [sourceGlobDir, widths[]]. widths=null => keep intrinsic size only.
const TARGETS = [
  { dir: 'images/sofas', widths: [400, 800, 1200] },
  { dir: 'hero', widths: [800, 1200, 1600] },
  { dir: 'icons', widths: null },
  { dir: '.', widths: null, only: ['logo.png', 'favicon.png'] },
];

const EXT = /\.(jpe?g|png)$/i;

async function walk(dir) {
  const abs = path.join(ROOT, dir);
  let entries = [];
  try { entries = await fs.readdir(abs, { withFileTypes: true }); }
  catch { return []; }
  const files = [];
  for (const e of entries) {
    if (e.isFile() && EXT.test(e.name)) files.push(path.join(abs, e.name));
  }
  return files;
}

// Re-encoding every variant takes many minutes, which is what timed out the
// production build. Existing outputs count as fresh; pass FORCE_IMAGES=1 to
// re-encode after replacing source art.
async function isFresh(src, out) {
  try {
    const [s, o] = await Promise.all([fs.stat(src), fs.stat(out)]);
    if (!process.env.FORCE_IMAGES) return true;
    return o.mtimeMs >= s.mtimeMs;
  } catch { return false; }
}

async function encode(src, out, format, width) {
  if (await isFresh(src, out)) return { skipped: true };
  let pipe = sharp(src, { failOn: 'none' });
  if (width) pipe = pipe.resize({ width, withoutEnlargement: true });
  if (format === 'avif') pipe = pipe.avif({ quality: 50, effort: 4 });
  else pipe = pipe.webp({ quality: 72, effort: 4 });
  await pipe.toFile(out);
  return { skipped: false };
}

function outName(src, format, width) {
  const dir = path.dirname(src);
  const base = path.basename(src).replace(EXT, '');
  const suffix = width ? `-${width}w` : '';
  return path.join(dir, `${base}${suffix}.${format}`);
}

async function processFile(src, widths) {
  const jobs = [];
  // full-size AVIF/WebP for <img> fallback swap
  jobs.push(encode(src, outName(src, 'avif'), 'avif'));
  jobs.push(encode(src, outName(src, 'webp'), 'webp'));
  if (widths) {
    for (const w of widths) {
      jobs.push(encode(src, outName(src, 'avif', w), 'avif', w));
      jobs.push(encode(src, outName(src, 'webp', w), 'webp', w));
    }
  }
  const results = await Promise.all(jobs);
  return results.filter(r => !r.skipped).length;
}

async function main() {
  let total = 0, written = 0;
  for (const t of TARGETS) {
    const files = await walk(t.dir);
    const filtered = t.only ? files.filter(f => t.only.includes(path.basename(f))) : files;
    for (const f of filtered) {
      total++;
      written += await processFile(f, t.widths);
    }
  }
  console.log(`[optimize-images] processed ${total} sources, wrote ${written} variants`);
}

main().catch(err => { console.error(err); process.exit(1); });