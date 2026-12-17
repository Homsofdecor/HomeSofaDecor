#!/usr/bin/env node
// Post-build prerenderer.
//
// Runs after `vite build` (via the `postbuild` npm script). Boots a static
// server against `dist/`, drives Playwright + system Chromium through every
// indexable route, and writes the fully-hydrated HTML (including
// react-helmet-async head tags) back into `dist/<route>/index.html`.
//
// SPA fallback still works: routes we can't reach (or routes not in the list)
// keep serving the original `dist/index.html` client-side.
//
// Failure is non-fatal — if Chromium is unavailable in the build env, we log
// a warning and leave the SPA build intact so the deploy still succeeds.

import { mkdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveSupabaseCredentials } from "./supabase-credentials.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = resolve(__dirname, "..", "dist");
const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;

if (!existsSync(DIST) || !existsSync(join(DIST, "index.html"))) {
  console.warn("[prerender] dist/ missing — skipping");
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Route list — mirror the sitemap's static entries. Dynamic routes
// (categories, products, blog posts) are appended below by fetching from
// Supabase at build time so each URL gets its own prerendered HTML with a
// unique title, description, canonical, and visible content.
// ---------------------------------------------------------------------------
const canonicalStaticRoutes = [
  "/",
  "/products",
  "/services",
  "/services/custom-sofa-manufacturing",
  "/services/sofa-upholstery",
  "/services/commercial-upholstery",
  "/services/interior-work",
  "/services/car-seat-upholstery",
  "/blog",
  "/sofas-in-bengaluru",
  "/custom-sofas-bengaluru",
  "/sofa-upholstery-bengaluru",
  "/sofa-sets-bengaluru",
  "/wooden-sofa-bengaluru",
  "/recliner-sofa-bengaluru",
  "/sofa-cum-bed-bengaluru",
  "/l-shape-sofa-bengaluru",
  "/custom-sofa-manufacturers-bengaluru",
  "/sofa-shop-hbr-layout",
  "/sofa-delivery-bangalore-areas",
  "/sofa-set-price-bengaluru",
  "/book-showroom-visit",
  "/request-quote",
  "/about-homsofadecor",
  "/shoaib-khan-founder",
  "/our-craftsmanship",
  "/customer-reviews",
  "/services/wood-polishing",
  // Google Ads landing pages (not in sitemap, noindex via meta). Must be listed
  // or the host serves a real 404 and Ads flags DESTINATION_NOT_WORKING.
  "/sofa-manufacturers-hbr-layout-lp",
  "/l-shape-sofa-bangalore-lp",
  "/sofa-sets-bangalore-lp",
  "/thank-you-sofa",
  // Previously missing from both this list and sitemap.xml, so they fell back
  // to dist/index.html and served the homepage. /contact is the primary NAP
  // page for local SEO; the four policy pages are commerce trust signals.
  "/contact",
  "/gallery",
  "/faq",
  "/sitemap",
  "/privacy-policy",
  "/terms",
  "/shipping-policy",
  "/returns-policy",
];

// Alias routes consolidate into a different canonical URL. The value is the
// destination — NOT the alias itself. prerender must not rewrite these to
// self-canonical, or the consolidation they exist to perform is destroyed.
const aliasRoutes = {
  "/wood-polishing": "/services/wood-polishing",
  "/wooden-polishing": "/services/wood-polishing",
  // Legacy landing pages superseded by the longer src/legacy-pages/landing/ versions.
  "/custom-sofas-bengaluru": "/custom-sofa-manufacturers-bengaluru",
  "/sofas-in-bengaluru": "/sofa-sets-bengaluru",
  // /portfolio renders the same component as /gallery.
  "/portfolio": "/gallery",
  // /about and /about-homsofadecor target the same intent. Keep the latter as
  // canonical (already indexed and in the sitemap) but still prerender /about
  // so its content stays crawlable — cross-canonical, NOT noindex.
  "/about": "/about-homsofadecor",
};

// Aliases are prerendered too — they must serve real HTML carrying the
// cross-canonical. Deduped because several aliases (e.g. the legacy Bengaluru
// landing pages) also appear in canonicalStaticRoutes.
const staticRoutes = [...new Set([...canonicalStaticRoutes, ...Object.keys(aliasRoutes)])];

// Routes whose canonical intentionally points somewhere else. Populated with
// the static aliases above, then extended with the slug_redirects stubs fetched
// from Supabase at build time.
const crossCanonical = new Map(Object.entries(aliasRoutes));

// Also prerender a dedicated 404 body so Lovable's SPA fallback serves a
// noindexed "not found" page instead of the homepage shell for unknown routes.
const NOT_FOUND_ROUTE = "/__404";

// ---------------------------------------------------------------------------
// Helpers to keep the SPA fallback (dist/index.html) free of any per-page
// canonical/OG that would otherwise be inherited by every unknown URL and
// cause Google to consolidate those URLs onto the homepage. Also used to
// synthesize a per-route noindex stub when prerender fails, so a snapshot
// failure never degrades to "serve homepage HTML at another URL".
// ---------------------------------------------------------------------------
const BASE_URL = "https://homsofadecor.com";

function auditCanonical(html, expectedUrl) {
  const m = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  return m ? m[1] === expectedUrl : false;
}

function rewriteCanonical(html, expectedUrl) {
  const tag = `<link rel="canonical" href="${expectedUrl}" data-rh="true">`;
  if (/<link[^>]+rel=["']canonical["'][^>]*>/i.test(html)) {
    return html.replace(/<link[^>]+rel=["']canonical["'][^>]*>/i, tag);
  }
  // Inject before </head>.
  return html.replace(/<\/head>/i, `${tag}</head>`);
}

function noindexStub(route) {
  const url = `${BASE_URL}${route}`;
  return `<!doctype html><html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${url}">
<title>Loading… | HOMSOFADECOR</title>
</head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`;
}

// ---------------------------------------------------------------------------
// Fetch dynamic routes from Supabase using the anon key (build time only).
// Failures are non-fatal: static routes still prerender.
// ---------------------------------------------------------------------------
async function fetchDynamicRoutes() {
  const { url, key } = resolveSupabaseCredentials();
  if (!url || !key) {
    // Hard failure. Previously this warned and returned [], which silently
    // shipped a build where every product/category/blog URL fell back to
    // dist/index.html (the homepage) — 166 of 194 sitemap URLs serving
    // homepage HTML. generate-sitemap.ts still lists those URLs, so a partial
    // build is strictly worse than no build.
    console.error(
      "[prerender] FATAL: Supabase credentials unavailable. Refusing to ship a build " +
        "in which sitemap.xml advertises product/category/blog URLs that were never prerendered."
    );
    process.exit(1);
  }

  const out = [];
  async function fetchRows(table, select, filter = "") {
    try {
      const endpoint = `${url}/rest/v1/${table}?select=${select}${filter ? `&${filter}` : ""}`;
      const res = await fetch(endpoint, {
        headers: { apikey: key, authorization: `Bearer ${key}` },
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        console.warn(`[prerender] ${table} HTTP ${res.status}: ${body.slice(0, 200)}`);
        return [];
      }
      const rows = await res.json();
      console.log(`[prerender] fetched ${rows.length} rows from ${table}`);
      return rows;
    } catch (err) {
      console.warn(`[prerender] ${table} fetch failed:`, err?.message || err);
      return [];
    }
  }

  const [cats, prods, posts, redirects] = await Promise.all([
    fetchRows("categories", "slug", "is_active=eq.true"),
    fetchRows("products", "slug", "is_active=eq.true"),
    fetchRows("blog_posts", "slug", "is_published=eq.true"),
    fetchRows("slug_redirects", "entity_type,old_slug,new_slug"),
  ]);

  const redirected = {
    product: new Set(redirects.filter((r) => r.entity_type === "product").map((r) => r.old_slug)),
    category: new Set(redirects.filter((r) => r.entity_type === "category").map((r) => r.old_slug)),
    blog: new Set(
      redirects
        .filter((r) => r.entity_type === "blog" || r.entity_type === "blog_post")
        .map((r) => r.old_slug)
    ),
  };

  for (const r of cats) if (r.slug && !redirected.category.has(r.slug)) out.push(`/category/${r.slug}`);
  for (const r of prods) if (r.slug && !redirected.product.has(r.slug)) out.push(`/products/${r.slug}`);
  for (const r of posts) if (r.slug && !redirected.blog.has(r.slug)) out.push(`/blog/${r.slug}`);

  console.log(
    `[prerender] dynamic: ${cats.length} categories, ${prods.length} products, ${posts.length} posts`
  );

  // Emit alias stubs for every old_slug so Googlebot lands on a per-URL page
  // with a self-canonical to the new slug and noindex — closest thing to a
  // 301 we can serve from a static host.
  try {
    let added = 0;
    for (const r of redirects) {
      const prefix =
        r.entity_type === "product"
          ? "/products"
          : r.entity_type === "category"
            ? "/category"
            : r.entity_type === "blog" || r.entity_type === "blog_post"
              ? "/blog"
              : null;
      if (!prefix) continue;
      const aliasPath = `${prefix}/${r.old_slug}`;
      out.push(aliasPath);
      // Record the destination so the canonical audit preserves the
      // cross-canonical instead of forcing the stub to self-canonical.
      crossCanonical.set(aliasPath, `${prefix}/${r.new_slug}`);
      added += 1;
    }
    console.log(`[prerender] redirect stubs: ${added}`);
  } catch (err) {
    console.warn("[prerender] slug_redirects fetch failed:", err?.message || err);
  }

  return out;
}

// ---------------------------------------------------------------------------
// Tiny static file server (no external deps). Falls back to /index.html on
// unknown routes so SPA links keep working during prerender navigation.
// ---------------------------------------------------------------------------
import { createServer } from "node:http";
import { extname } from "node:path";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

function startServer() {
  const server = createServer((req, res) => {
    try {
      const url = new URL(req.url, ORIGIN);
      let filePath = join(DIST, decodeURIComponent(url.pathname));
      if (existsSync(filePath) && !filePath.endsWith("/")) {
        const stat = statSync(filePath);
        if (stat.isDirectory()) {
          const idx = join(filePath, "index.html");
          if (existsSync(idx)) filePath = idx;
          else filePath = join(DIST, "index.html");
        }
      } else {
        filePath = join(DIST, "index.html");
      }
      const ext = extname(filePath).toLowerCase();
      res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
      res.end(readFileSync(filePath));
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });
  return new Promise((resolveReady, reject) => {
    server.on("error", reject);
    server.listen(PORT, "127.0.0.1", () => resolveReady(server));
  });
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  let playwright;
  try {
    playwright = await import("playwright");
  } catch {
    console.warn("[prerender] playwright not installed — skipping (SPA fallback active)");
    return;
  }

  const server = await startServer();
  console.log(`[prerender] static server ready at ${ORIGIN}`);

  const dynamicRoutes = await fetchDynamicRoutes();
  const routes = [...staticRoutes, ...dynamicRoutes, NOT_FOUND_ROUTE];
  console.log(`[prerender] total routes: ${routes.length}`);

  let browser;
  // System Chromium path — Playwright's own headless-shell may not be
  // installed. `/bin/chromium` is what the sandbox ships with.
  const executablePath =
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
    (existsSync("/bin/chromium") ? "/bin/chromium" : undefined);

  try {
    browser = await playwright.chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
  } catch (err) {
    console.warn("[prerender] chromium launch failed — skipping:", err?.message || err);
    await new Promise((r) => server.close(r));
    return;
  }

  const context = await browser.newContext({
    viewport: { width: 1280, height: 1024 },
    userAgent:
      "Mozilla/5.0 (compatible; HomsofadecorPrerender/1.0; +https://homsofadecor.com)",
  });

  let ok = 0;
  let failed = 0;
  const failedCanonical = [];
  const placeholderHits = [];

  // Routes are snapshotted by a small pool of concurrent pages rather than one
  // at a time. Sequentially, 287 routes took ~13 minutes — long enough to risk
  // hitting a hosted build timeout. Each route is independent (its own page,
  // its own file), so this is safe, and CONCURRENCY can be tuned down if the
  // build machine is memory-constrained.
  // Default 4 rather than 6: each concurrent page is a Chromium renderer
  // process, and a hosted build container has less memory than a dev machine.
  // 4 still takes 287 routes from ~13 minutes to roughly 3. Raise via
  // PRERENDER_CONCURRENCY where there is headroom.
  const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 4);
  let cursor = 0;
  const started = Date.now();

  async function snapshotRoute(route, page) {
    try {
      const url = `${ORIGIN}${route}`;
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 });
      // Wait for the React app to mount an <h1> or the NotFound marker before
      // considering the route "rendered". This is more reliable than
      // networkidle when Supabase queries keep the network busy.
      // Alias routes point at slugs that no longer resolve, so the page sits on
      // a loading state and never paints an <h1>. Their snapshot only needs to
      // carry the cross-canonical, which is injected below, so cap the wait
      // rather than burning the full timeout on all 58 slug_redirects stubs.
      const contentTimeout = crossCanonical.has(route) ? 3_000 : 20_000;
      await page
        .waitForFunction(
          () => !!document.querySelector("h1, [data-not-found]"),
          { timeout: contentTimeout }
        )
        .catch(() => {
          console.warn(`[prerender] ${route} — no <h1> after ${contentTimeout / 1000}s`);
        });

      // Wait for react-helmet-async to have flushed the per-route canonical.
      // This is the tag Google uses to consolidate duplicates, so we refuse
      // to snapshot a page until Helmet has written it.
      //
      // Skipped for alias routes: a legacy slug renders NotFound, which emits
      // no canonical, so this would burn the full timeout on every one of them.
      // The post-write audit below injects the correct cross-canonical anyway.
      // With 58 slug_redirects rows, skipping this saves ~12 minutes per build.
      if (!crossCanonical.has(route)) {
        await page
          .waitForFunction(
            () => !!document.querySelector('link[rel="canonical"]'),
            { timeout: 12_000 }
          )
          .catch(() => {
            console.warn(`[prerender] ${route} — no canonical after 12s`);
          });
      }
      await page.waitForTimeout(600);

      // Strip dev-only noise before snapshot.
      await page.evaluate(() => {
        document.querySelectorAll("script[data-lovable]").forEach((n) => n.remove());
      });

      let html = await page.content();

      // Unresolved authoring placeholders must never reach production. The
      // founder page shipped "With {{NEEDS_INPUT: years}} years of hands-on
      // experience" to live traffic and to every crawler that read it.
      const placeholders = html.match(/\{\{\s*NEEDS_[^}]*\}\}/g);
      if (placeholders) {
        placeholderHits.push({ route, placeholders: [...new Set(placeholders)] });
      }

      // Mark the snapshot so we can detect prerendered pages at runtime.
      html = html.replace("<html", '<html data-prerendered="true"');

      // The 404 body is written as /404.html (not /__404/index.html) so
      // Lovable's static host can serve it for unknown paths if configured.
      if (route === NOT_FOUND_ROUTE) {
        writeFileSync(join(DIST, "404.html"), html, "utf8");
      } else {
        // Alias routes deliberately declare a canonical pointing at their
        // destination. Everything else must be self-canonical.
        const target = crossCanonical.get(route);
        const expectedCanonical = `${BASE_URL}${target ?? (route === "/" ? "/" : route)}`;
        // Post-write audit: ensure the emitted canonical matches what this
        // route is supposed to declare. If not, force it — a wrong canonical is
        // worse than none.
        if (!auditCanonical(html, expectedCanonical)) {
          console.warn(
            `[prerender] ${route} — canonical mismatch, forcing to ${expectedCanonical}`
          );
          html = rewriteCanonical(html, expectedCanonical);
        }
        const outDir = route === "/" ? DIST : join(DIST, route);
        mkdirSync(outDir, { recursive: true });
        writeFileSync(join(outDir, "index.html"), html, "utf8");
      }
      ok += 1;
      console.log(`[prerender] ✓ ${route}`);
    } catch (err) {
      failed += 1;
      // An alias/redirect stub that fails is a minor loss — it still gets a
      // per-route noindex stub below, so it never degrades to serving the
      // homepage. A canonical route failing is serious: that is a real page
      // nobody can reach. Track them separately so the build only hard-fails
      // on the latter (see the exit check after the loop).
      if (!crossCanonical.has(route)) failedCanonical.push(route);
      console.warn(`[prerender] ✗ ${route} — ${err?.message || err}`);
      // On failure, write a per-route noindex stub so the static host does
      // NOT fall back to serving dist/index.html (which would inherit the
      // homepage canonical and cause "duplicate without canonical" in GSC).
      if (route !== NOT_FOUND_ROUTE && route !== "/") {
        try {
          const outDir = join(DIST, route);
          mkdirSync(outDir, { recursive: true });
          writeFileSync(join(outDir, "index.html"), noindexStub(route), "utf8");
          console.log(`[prerender] wrote noindex stub for ${route}`);
        } catch (e) {
          console.warn(`[prerender] failed to write stub for ${route}:`, e?.message || e);
        }
      }
    }
  }

  async function worker() {
    // Each worker keeps ONE page for its whole lifetime instead of opening and
    // closing one per route. Page creation was a meaningful share of the old
    // runtime.
    const page = await context.newPage();
    let current = "";
    page.on("pageerror", (e) =>
      console.warn(`[prerender] ${current} pageerror:`, e.message)
    );
    try {
      while (true) {
        const i = cursor++;
        if (i >= routes.length) break;
        current = routes[i];
        await snapshotRoute(current, page);
      }
    } finally {
      await page.close().catch(() => {});
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, routes.length) }, () => worker())
  );

  console.log(
    `[prerender] ${routes.length} routes in ${Math.round((Date.now() - started) / 1000)}s ` +
      `(concurrency ${CONCURRENCY})`
  );

  await browser.close();
  await new Promise((r) => server.close(r));

  // -------------------------------------------------------------------------
  // Homepage canonical.
  //
  // This block used to STRIP the canonical and og:url from dist/index.html, on
  // the theory that the static host serves that file as the SPA fallback and
  // every unknown URL would otherwise inherit the homepage's canonical.
  //
  // But dist/index.html *is* the homepage — route "/" writes here. So the
  // fallback protection silently destroyed the canonical on the single most
  // important page on the site, leaving it to client-side hydration that
  // non-JS crawlers (most AI crawlers) never run.
  //
  // The tradeoff was also backwards. An unknown URL that inherits
  // canonical=https://homsofadecor.com/ gets *consolidated into the homepage* —
  // which is exactly what you want for a junk URL. The alternative, which is
  // what shipped, was an unknown URL serving homepage content with NO canonical
  // and `index, follow` — free to be indexed as a separate near-duplicate.
  //
  // So: keep the homepage canonical. The real soft-404 fix is host-level (serve
  // dist/404.html with a 404 status for unmatched paths — see public/_redirects),
  // not canonical surgery.
  // -------------------------------------------------------------------------
  try {
    const indexPath = join(DIST, "index.html");
    if (existsSync(indexPath)) {
      let html = readFileSync(indexPath, "utf8");
      const homeCanonical = `${BASE_URL}/`;
      if (!auditCanonical(html, homeCanonical)) {
        html = rewriteCanonical(html, homeCanonical);
        writeFileSync(indexPath, html, "utf8");
        console.log(`[prerender] homepage canonical set to ${homeCanonical}`);
      } else {
        console.log("[prerender] homepage canonical already correct");
      }
    }
  } catch (e) {
    console.warn("[prerender] failed to verify homepage canonical:", e?.message || e);
  }

  if (placeholderHits.length) {
    console.error("\n[prerender] FATAL: unresolved authoring placeholders in prerendered HTML:");
    for (const hit of placeholderHits) {
      console.error(`  ${hit.route} — ${hit.placeholders.join(", ")}`);
    }
    console.error("Fill these in before deploying. Refusing to ship.\n");
    process.exit(1);
  }

  console.log(`[prerender] done: ${ok} succeeded, ${failed} failed`);

  // Fail the build only on SYSTEMIC breakage, not on flake.
  //
  // Every failed route already gets a per-route noindex stub, so a handful of
  // timeouts degrade gracefully and never regress into serving the homepage.
  // What must never ship silently is the original defect: the dynamic routes
  // failing or being skipped wholesale while sitemap.xml still advertises them.
  // A threshold catches that while letting one flaky page through — important
  // on a hosted builder where a single stall should not block a deploy.
  const canonicalCount = routes.length - crossCanonical.size;
  const tolerated = Math.max(5, Math.floor(canonicalCount * 0.02));
  if (failedCanonical.length) {
    console.warn(
      `[prerender] ${failedCanonical.length} canonical route(s) failed (tolerating up to ${tolerated}):`
    );
    for (const r of failedCanonical.slice(0, 20)) console.warn(`  ${r}`);
  }
  if (failedCanonical.length > tolerated) {
    console.error(
      `[prerender] FATAL: ${failedCanonical.length} of ${canonicalCount} canonical routes failed. ` +
        "That is systemic, not flake — sitemap.xml would advertise pages this build never generated."
    );
    process.exit(1);
  }
  if (failed > 0) {
    console.warn(
      `[prerender] ${failed} alias/redirect stub(s) failed — tolerated, each has a noindex stub.`
    );
  }
}

main().catch((err) => {
  console.warn("[prerender] fatal:", err?.message || err);
  // Never fail the build — SPA fallback is still valid.
  process.exit(0);
});