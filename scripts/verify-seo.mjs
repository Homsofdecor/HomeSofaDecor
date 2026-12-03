// Post-deploy SEO verification.
//
// Usage:
//   node scripts/verify-seo.mjs [base] [--all] [--limit=N]
//
//   base     default https://homsofadecor.com
//   --all    check every URL in sitemap.xml (default: a representative sample)
//   --limit  cap the number of URLs checked
//
// Exits non-zero when a check fails, so it can gate a deploy.
//
// -----------------------------------------------------------------------------
// This script previously passed a site whose homepage had no canonical at all
// and whose product/category/blog URLs were serving the homepage's HTML. Two
// holes caused that:
//
//   1. The canonical check read `r.canonical !== "—"`, where "—" was the
//      sentinel for "no canonical found". Excluding it meant a page with NO
//      canonical could never fail — the exact defect on the homepage.
//   2. There was no check that a page's content actually belonged to its URL,
//      so 166 URLs returning byte-identical homepage HTML looked healthy.
//
// Both are now hard failures. Do not reintroduce a "missing is fine" branch.
// -----------------------------------------------------------------------------

const args = process.argv.slice(2);
const BASE = (args.find((a) => !a.startsWith("--")) || "https://homsofadecor.com").replace(/\/+$/, "");
const CHECK_ALL = args.includes("--all");
const LIMIT = Number((args.find((a) => a.startsWith("--limit=")) || "").split("=")[1]) || Infinity;

// Routes that intentionally declare a canonical pointing elsewhere.
// Must mirror `aliasRoutes` in scripts/prerender.mjs.
const ALIASES = {
  "/wood-polishing": "/services/wood-polishing",
  "/wooden-polishing": "/services/wood-polishing",
  "/custom-sofas-bengaluru": "/custom-sofa-manufacturers-bengaluru",
  "/sofas-in-bengaluru": "/sofa-sets-bengaluru",
  "/portfolio": "/gallery",
};

// Indexable pages that are deliberately absent from sitemap.xml but must still
// render their own content (not the homepage).
const EXTRA_PATHS = ["/contact", "/gallery", "/faq", "/about", "/sitemap"];

const pick = (html, re) => {
  const m = html.match(re);
  return m ? m[1].replace(/\s+/g, " ").trim() : null;
};

const getTitle = (html) => pick(html, /<title>([^<]*)<\/title>/i);
const getCanonical = (html) =>
  pick(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i);
const getRobots = (html) =>
  pick(html, /<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i);
const getDescription = (html) =>
  pick(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);

async function fetchSitemapPaths() {
  const res = await fetch(`${BASE}/sitemap.xml`);
  if (!res.ok) throw new Error(`sitemap.xml returned HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].trim().replace(BASE, "")
  );
}

// A representative sample: every static path, plus the first few of each
// dynamic family. Enough to catch a systemic prerender failure without
// hammering the origin on every deploy.
function sample(paths) {
  const dynamic = { "/products/": [], "/category/": [], "/blog/": [] };
  const statics = [];
  for (const p of paths) {
    const prefix = Object.keys(dynamic).find((d) => p.startsWith(d));
    if (prefix) dynamic[prefix].push(p);
    else statics.push(p);
  }
  return [...statics, ...Object.values(dynamic).flatMap((list) => list.slice(0, 3))];
}

const failures = [];
const warnings = [];
const rows = [];

function fail(path, message) {
  failures.push(`${path} — ${message}`);
}

async function check(path, homepageTitle) {
  const url = `${BASE}${path}`;
  let res;
  try {
    res = await fetch(url, { redirect: "manual" });
  } catch (e) {
    fail(path, `request failed: ${e.message}`);
    return;
  }

  if (res.status >= 400) {
    fail(path, `HTTP ${res.status}`);
    return;
  }
  if (res.status >= 300) {
    warnings.push(`${path} — HTTP ${res.status} redirect to ${res.headers.get("location")}`);
    return;
  }

  const html = await res.text();
  const title = getTitle(html);
  const canonical = getCanonical(html);
  const robots = getRobots(html) || "";
  const description = getDescription(html);
  const noindex = /noindex/i.test(robots);
  const expected = `${BASE}${ALIASES[path] ?? path}`;

  rows.push({ path, status: res.status, title, canonical, bytes: html.length });

  // --- Check 1: is this page actually its own page, or the SPA fallback? -----
  // The bug this exists to catch: 166 sitemap URLs served byte-identical
  // homepage HTML at HTTP 200 with index,follow and no canonical.
  if (path !== "/" && homepageTitle && title === homepageTitle) {
    fail(
      path,
      `serving the HOMEPAGE — title is "${title}". This URL was never prerendered ` +
        `and is falling back to index.html.`
    );
    return;
  }

  // --- Check 2: canonical must exist on anything indexable ------------------
  if (!canonical) {
    if (noindex) {
      warnings.push(`${path} — no canonical, but noindex so not fatal`);
    } else {
      fail(path, "NO canonical tag on an indexable page");
    }
    return;
  }

  // --- Check 3: canonical must point where we expect ------------------------
  if (canonical !== expected) {
    const hint = ALIASES[path] ? ` (alias — expected to point at ${ALIASES[path]})` : "";
    fail(path, `canonical is "${canonical}", expected "${expected}"${hint}`);
  }

  // --- Check 4: noindex and a cross-canonical are contradictory -------------
  if (noindex && ALIASES[path]) {
    fail(
      path,
      "declares BOTH noindex and a canonical to another URL — Google ignores the " +
        "canonical on a noindexed page, so the consolidation silently fails"
    );
  }

  // --- Check 5: basic on-page completeness ---------------------------------
  if (!title) fail(path, "missing <title>");
  else if (title.length > 60) warnings.push(`${path} — title is ${title.length} chars (truncates ~60)`);
  if (!description) fail(path, "missing meta description");
  else if (description.length > 160)
    warnings.push(`${path} — meta description is ${description.length} chars (truncates ~160)`);
}

async function main() {
  console.log(`\nSEO verification for ${BASE}\n`);

  // The homepage title is the fingerprint for the SPA-fallback check, so it
  // must be fetched first and separately.
  const homeRes = await fetch(`${BASE}/`);
  const homeHtml = await homeRes.text();
  const homepageTitle = getTitle(homeHtml);
  console.log(`Homepage title (fallback fingerprint): "${homepageTitle}"\n`);

  let paths;
  try {
    const sitemapPaths = await fetchSitemapPaths();
    paths = CHECK_ALL ? sitemapPaths : sample(sitemapPaths);
    for (const extra of EXTRA_PATHS) if (!paths.includes(extra)) paths.push(extra);
    for (const alias of Object.keys(ALIASES)) if (!paths.includes(alias)) paths.push(alias);
    console.log(`Checking ${Math.min(paths.length, LIMIT)} of ${sitemapPaths.length} sitemap URLs${CHECK_ALL ? " (--all)" : " (sample)"}\n`);
  } catch (e) {
    console.error(`Could not read sitemap.xml: ${e.message}`);
    process.exit(1);
  }

  paths = paths.slice(0, LIMIT);
  for (const path of paths) await check(path, homepageTitle);

  // --- Soft-404 probe -------------------------------------------------------
  const junk = `/__seo-verify-nonexistent-${Date.now()}`;
  try {
    const res = await fetch(`${BASE}${junk}`, { redirect: "manual" });
    if (res.status === 200) {
      const body = await res.text();
      const title = getTitle(body);
      fail(
        junk,
        `unknown URL returned HTTP 200${title === homepageTitle ? " with the HOMEPAGE content" : ""} ` +
          `— should be 404. Check the host's 404 configuration (public/_redirects).`
      );
    }
  } catch {
    /* a network error here is not an SEO failure */
  }

  // --- Default OG image must exist -----------------------------------------
  const ogMatch = homeHtml.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  if (ogMatch) {
    try {
      const ogRes = await fetch(ogMatch[1], { method: "HEAD" });
      if (!ogRes.ok) fail("og:image", `${ogMatch[1]} returned HTTP ${ogRes.status}`);
    } catch (e) {
      fail("og:image", `${ogMatch[1]} unreachable: ${e.message}`);
    }
  } else {
    fail("/", "homepage declares no og:image");
  }

  // --- Report ---------------------------------------------------------------
  console.log("| URL | HTTP | Bytes | Title | Canonical |");
  console.log("|-----|------|-------|-------|-----------|");
  for (const r of rows) {
    console.log(
      `| \`${r.path}\` | ${r.status} | ${r.bytes} | ${(r.title || "—").slice(0, 60)} | ${r.canonical || "—"} |`
    );
  }

  if (warnings.length) {
    console.log(`\n⚠  ${warnings.length} warning(s):`);
    for (const w of warnings) console.log(`   - ${w}`);
  }

  if (failures.length) {
    console.error(`\n❌ ${failures.length} failure(s):`);
    for (const f of failures) console.error(`   - ${f}`);
    process.exit(1);
  }

  console.log(`\n✓ All ${rows.length} checked URLs passed.`);
}

main().catch((err) => {
  console.error("verify-seo failed:", err);
  process.exit(1);
});
