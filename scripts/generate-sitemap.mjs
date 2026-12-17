// Runs before `vite dev` and `vite build` via predev/prebuild hooks.
// Pulls live products, categories, and blog posts from Supabase using the
// publishable (anon) key and writes a static public/sitemap.xml served from
// https://homsofadecor.com/sitemap.xml. No supabase.co URLs end up in output.

import { existsSync, statSync, writeFileSync } from "fs";
import { execFileSync } from "child_process";
import { resolve } from "path";
// Shared with scripts/prerender.mjs. These two used to resolve credentials
// independently and disagree, which is what let the sitemap advertise 166 URLs
// the prerenderer never generated. Do not inline a fallback here again.
import { resolveSupabaseCredentials } from "./supabase-credentials.mjs";

const BASE_URL = "https://homsofadecor.com";
const { url: SUPABASE_URL, key: SUPABASE_KEY } = resolveSupabaseCredentials();

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    "[sitemap] FATAL: Supabase credentials unavailable - refusing to emit a sitemap " +
      "missing every product, category and blog URL."
  );
  process.exit(1);
}

/**
 * @typedef {Object} Entry
 * @property {string} path
 * @property {string} [lastmod]
 * @property {string} [changefreq] always|hourly|daily|weekly|monthly|yearly|never
 * @property {string} [priority]
 */

const today = new Date().toISOString().split("T")[0];

// Last-modified date for a static page.
//
// File mtime is useless here: a fresh clone or CI checkout stamps every file
// with the checkout time, which is why every static entry in the previous
// sitemap carried the same lastmod. Ask git for the real last commit date and
// fall back to mtime only when git isn't available (e.g. a source tarball).
function fileLastmod(path) {
  const absolute = resolve(path);
  if (!existsSync(absolute)) return today;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", path], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {
    /* git unavailable or file untracked - fall through to mtime */
  }
  return statSync(absolute).mtime.toISOString().split("T")[0];
}

/** @type {Entry[]} */
const landingEntries = [
  { path: "/", changefreq: "weekly", priority: "1.0", lastmod: fileLastmod("src/legacy-pages/Index.tsx") },
  { path: "/products", changefreq: "daily", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/Products.tsx") },
  { path: "/blog", changefreq: "weekly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/Blog.tsx") },
  { path: "/services", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/Services.tsx") },
  { path: "/services/custom-sofa-manufacturing", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/ServiceDetail.tsx") },
  { path: "/services/sofa-upholstery", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/ServiceDetail.tsx") },
  { path: "/services/commercial-upholstery", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/ServiceDetail.tsx") },
  { path: "/services/interior-work", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/ServiceDetail.tsx") },
  { path: "/services/car-seat-upholstery", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/ServiceDetail.tsx") },
  { path: "/services/wood-polishing", changefreq: "monthly", priority: "0.8", lastmod: fileLastmod("src/legacy-pages/WoodPolishingService.tsx") },
  { path: "/sofas-in-bengaluru", changefreq: "monthly", priority: "0.8", lastmod: fileLastmod("src/legacy-pages/SofasInBengaluru.tsx") },
  { path: "/custom-sofas-bengaluru", changefreq: "monthly", priority: "0.8", lastmod: fileLastmod("src/legacy-pages/CustomSofasBengaluru.tsx") },
  { path: "/sofa-upholstery-bengaluru", changefreq: "monthly", priority: "0.8", lastmod: fileLastmod("src/legacy-pages/SofaUpholsteryBengaluru.tsx") },
  { path: "/sofa-sets-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/SofaSetsBengaluru.tsx") },
  { path: "/wooden-sofa-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/WoodenSofaBengaluru.tsx") },
  { path: "/recliner-sofa-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/ReclinerSofaBengaluru.tsx") },
  { path: "/sofa-cum-bed-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/SofaCumBedBengaluru.tsx") },
  { path: "/l-shape-sofa-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/LShapeSofaBengaluru.tsx") },
  { path: "/custom-sofa-manufacturers-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/CustomSofaManufacturersBengaluru.tsx") },
  { path: "/sofa-shop-hbr-layout", changefreq: "monthly", priority: "0.8", lastmod: fileLastmod("src/legacy-pages/landing/SofaShopHbrLayout.tsx") },
  { path: "/sofa-delivery-bangalore-areas", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/landing/SofaDeliveryBangalore.tsx") },
  { path: "/sofa-set-price-bengaluru", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/landing/SofaSetPriceBengaluru.tsx") },
  { path: "/book-showroom-visit", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/BookShowroomVisit.tsx") },
  { path: "/request-quote", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/RequestQuote.tsx") },
  { path: "/about-homsofadecor", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/AboutHomsofadecor.tsx") },
  { path: "/shoaib-khan-founder", changefreq: "monthly", priority: "0.6", lastmod: fileLastmod("src/legacy-pages/ShoaibKhanFounder.tsx") },
  { path: "/our-craftsmanship", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/OurCraftsmanship.tsx") },
  { path: "/customer-reviews", changefreq: "monthly", priority: "0.6", lastmod: fileLastmod("src/legacy-pages/CustomerReviews.tsx") },
  // Previously absent from the sitemap AND from the prerender route list, so
  // they served homepage HTML. /contact is the primary NAP page for local SEO;
  // the policy pages are commerce trust signals Google weighs for E-E-A-T.
  { path: "/contact", changefreq: "monthly", priority: "0.9", lastmod: fileLastmod("src/legacy-pages/Contact.tsx") },
  { path: "/gallery", changefreq: "weekly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/Gallery.tsx") },
  { path: "/faq", changefreq: "monthly", priority: "0.7", lastmod: fileLastmod("src/legacy-pages/FAQ.tsx") },
  { path: "/sitemap", changefreq: "monthly", priority: "0.3", lastmod: fileLastmod("src/legacy-pages/Sitemap.tsx") },
  { path: "/privacy-policy", changefreq: "yearly", priority: "0.3", lastmod: fileLastmod("src/legacy-pages/PrivacyPolicy.tsx") },
  { path: "/terms", changefreq: "yearly", priority: "0.3", lastmod: fileLastmod("src/legacy-pages/Terms.tsx") },
  { path: "/shipping-policy", changefreq: "yearly", priority: "0.4", lastmod: fileLastmod("src/legacy-pages/ShippingPolicy.tsx") },
  { path: "/returns-policy", changefreq: "yearly", priority: "0.4", lastmod: fileLastmod("src/legacy-pages/ReturnsPolicy.tsx") },
];

// URLs that canonicalize to a different page. They are prerendered (so they
// serve real HTML with a cross-canonical) but must NOT appear in the sitemap -
// a sitemap should only list final canonical URLs.
// Must mirror `aliasRoutes` in scripts/prerender.mjs.
const ALIAS_PATHS = new Set([
  "/wood-polishing",
  "/wooden-polishing",
  "/custom-sofas-bengaluru",
  "/sofas-in-bengaluru",
  "/portfolio",
  "/about",
]);

async function fetchTable(table, select, filter) {
  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${select}&${filter}`;
  try {
    const res = await fetch(url, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (!res.ok) {
      console.warn(`sitemap: ${table} fetch failed (${res.status})`);
      return [];
    }
    return await res.json();
  } catch (err) {
    console.warn(`sitemap: ${table} fetch error`, err);
    return [];
  }
}

function normLastmod(v) {
  if (typeof v === "string" && v.length >= 10) return v.slice(0, 10);
  return today;
}

async function main() {
  const [products, categories, posts, redirects] = await Promise.all([
    fetchTable("products", "slug,updated_at", "is_active=eq.true"),
    fetchTable("categories", "slug,name,description,created_at", "is_active=eq.true"),
    fetchTable("blog_posts", "slug,updated_at,published_at", "is_published=eq.true"),
    fetchTable("slug_redirects", "entity_type,old_slug", ""),
  ]);

  // Drop any slug that has been superseded (present as old_slug in slug_redirects).
  // Ensures the sitemap only lists final canonical URLs - no redirecting URLs.
  const redirected = {
    product: new Set(redirects.filter(r => r.entity_type === "product").map(r => r.old_slug)),
    category: new Set(redirects.filter(r => r.entity_type === "category").map(r => r.old_slug)),
    blog: new Set(redirects.filter(r => r.entity_type === "blog" || r.entity_type === "blog_post").map(r => r.old_slug)),
  };

  /** @type {Entry[]} */
  const dynamic = [
    ...categories
      .filter((c) => c.slug && !redirected.category.has(c.slug))
      .map((c) => ({
        path: `/category/${c.slug}`,
        lastmod: normLastmod(c.created_at),
        changefreq: "weekly",
        priority: "0.8",
      })),
    ...products
      .filter((p) => p.slug && !redirected.product.has(p.slug))
      .map((p) => ({
        path: `/products/${p.slug}`,
        lastmod: normLastmod(p.updated_at || p.published_at),
        changefreq: "weekly",
        priority: "0.7",
      })),
    ...posts
      .filter((p) => p.slug && !redirected.blog.has(p.slug))
      .map((p) => ({
        path: `/blog/${p.slug}`,
        lastmod: normLastmod(p.updated_at),
        changefreq: "monthly",
        priority: "0.6",
      })),
  ];

  const entries = [...landingEntries, ...dynamic]
    .filter((e) => !e.path.includes("//"))
    .filter((e) => !ALIAS_PATHS.has(e.path))
    .map((e) => ({ ...e, path: e.path.length > 1 ? e.path.replace(/\/+$/, "") : e.path }));
  const seen = new Set();
  const deduped = entries.filter((e) => {
    if (seen.has(e.path)) return false;
    seen.add(e.path);
    return true;
  });

  const urls = deduped.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n")
  );

  const xml = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");

  writeFileSync(resolve("public/sitemap.xml"), xml);
  console.log(`sitemap.xml written (${deduped.length} entries)`);

  writeLlmsTxt(categories);
}

// ---------------------------------------------------------------------------
// llms.txt
//
// Generated from the same live `categories` rows that feed the sitemap. It used
// to be hand-maintained and had drifted badly: all seven category links it
// advertised (/category/sofa-sets, /category/wooden-sofa, ...) pointed at slugs
// that do not exist, and it told AI assistants the business does not offer
// repair or re-upholstery - contradicted by five service pages, the category
// list, and dozens of blog posts.
//
// Keep the prose here in sync with the service pages. The category list takes
// care of itself.
// ---------------------------------------------------------------------------
function writeLlmsTxt(categories) {
  const catLines = categories
    .filter((c) => c.slug && c.name)
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
    .map((c) => {
      const desc = String(c.description || "").replace(/\s+/g, " ").trim();
      return `- [${c.name}](/category/${c.slug})${desc ? `: ${desc}` : ""}`;
    })
    .join("\n");

  const content = `# HOMSOFADECOR

> Premium custom sofa and furniture maker based in HBR Layout, Bengaluru. Owner: Shoaib Khan. Showroom and workshop offering made-to-order sofas, recliners, sofa-cum-beds, designer sofa sets, wooden sofas, bed headboards and dining tables. HOMSOFADECOR also services existing furniture: sofa re-upholstery, re-cushioning, frame repair, commercial upholstery, car seat upholstery, and wood polishing. New sofas range from Rs. 13,000 to Rs. 1,50,000+; re-upholstery starts at Rs. 4,000. Custom fabric, colour and size options on every product.

HOMSOFADECOR is a Bengaluru-based furniture brand that both manufactures new custom sofas and services existing furniture. From our HBR Layout showroom and workshop we (1) build made-to-order sofas, recliners, sofa-cum-beds and designer sets in your choice of fabric, colour and size, and (2) re-upholster, re-cushion and repair furniture - whether we made it or not. Delivery across Bengaluru and pan-India.

## Categories

${catLines}

## Services

- [Services overview](/services): Every service line offered alongside new manufacturing.
- [Custom sofa manufacturing](/services/custom-sofa-manufacturing): Built-to-order sofas in your choice of size, fabric and configuration.
- [Sofa upholstery](/services/sofa-upholstery): Re-upholstery and fabric replacement for existing sofas, including frame repair and reinforcement.
- [Commercial upholstery](/services/commercial-upholstery): Bulk upholstery for offices, hotels, restaurants and hospitals, with annual maintenance contracts.
- [Interior work](/services/interior-work): Interior design and custom furniture for homes and offices.
- [Car seat upholstery](/services/car-seat-upholstery): Car interior re-upholstery and restoration.
- [Wood polishing](/services/wood-polishing): Melamine, PU, French and lacquer refinishing for furniture, doors and antiques.

## Buying guides and local pages

- [Sofa set price guide](/sofa-set-price-bengaluru): Full price matrix by configuration and fabric grade.
- [Sofa sets in Bengaluru](/sofa-sets-bengaluru): Buying guide for 3+2, L-shape and sectional sets.
- [L-shape sofas in Bengaluru](/l-shape-sofa-bengaluru): Sizing and layout guidance for L-shape sofas.
- [Recliner sofas in Bengaluru](/recliner-sofa-bengaluru): Manual and electric recliner comparison.
- [Sofa cum beds in Bengaluru](/sofa-cum-bed-bengaluru): Pull-out, click-clack and futon mechanisms compared.
- [Wooden sofas in Bengaluru](/wooden-sofa-bengaluru): Teak, sheesham and rosewood options.
- [Custom sofa manufacturers in Bengaluru](/custom-sofa-manufacturers-bengaluru): How to commission a bespoke sofa.
- [Sofa shop in HBR Layout](/sofa-shop-hbr-layout): Showroom address, hours, parking and what is on the floor.
- [Sofa delivery across Bengaluru](/sofa-delivery-bangalore-areas): Delivery coverage and timelines by area.
- [Sofa upholstery in Bengaluru](/sofa-upholstery-bengaluru): Re-upholstery and fabric replacement service page.

## Pages

- [Home](/): Overview of HOMSOFADECOR's sofas, categories and featured collections.
- [Products](/products): Full catalogue of sofas and furniture available to order.
- [Gallery](/gallery): Photographs of completed sofa and interior projects in Bengaluru.
- [Blog](/blog): Buying guides, care and maintenance tips, and design inspiration.
- [About](/about-homsofadecor): Company story, craftsmanship and the HBR Layout workshop.
- [Shoaib Khan, founder](/shoaib-khan-founder): Founder background and design philosophy.
- [Our craftsmanship](/our-craftsmanship): How a HOMSOFADECOR sofa is built, stage by stage.
- [Customer reviews](/customer-reviews): What Bengaluru customers say.
- [Contact](/contact): Phone, WhatsApp, email and showroom address in HBR Layout, Bengaluru.
- [Book a showroom visit](/book-showroom-visit): Schedule a visit to the HBR Layout showroom.
- [Request a quote](/request-quote): Get a price for a custom build.
- [FAQ](/faq): Shipping, returns, warranty, customisation and payment questions.

## Contact & Service Areas

- Showroom and workshop: HBR Layout, Bengaluru, Karnataka, India.
- Owner: Shoaib Khan.
- Website: https://homsofadecor.com
- Bengaluru neighbourhoods served with free doorstep delivery, home measurement and pickup/drop: HBR Layout, Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Thanisandra, Hebbal, Horamavu, RT Nagar, Jakkur, Yelahanka, Lingarajapuram, Frazer Town, Cox Town, Benson Town, Indiranagar, HAL Old Airport Road, KR Puram, Ashok Nagar, MG Road, Brigade Road, UB City, Marathahalli, Whitefield, Rajajinagar, Vijayanagar, Jayanagar, Madiwala, Bommasandra, Koramangala, HSR Layout, Sarjapur and Electronic City.

## Optional

- [Privacy policy](/privacy-policy)
- [Terms](/terms)
- [Shipping policy](/shipping-policy)
- [Returns policy](/returns-policy)
- [Sitemap](/sitemap)
`;

  // Site style rule: plain hyphens only. Category descriptions come from the
  // database and can contain em/en dashes, so normalise the whole file here.
  writeFileSync(resolve("public/llms.txt"), content.replace(/[\u{2013}\u{2014}]/gu, "-"));
  console.log(`llms.txt written (${categories.length} categories)`);
}

main().catch((err) => {
  console.error("sitemap generation failed:", err);
  // Exit non-zero so a broken sitemap fails the build. `predev` still wraps
  // this in `|| true` so local dev is never blocked, but a production build
  // must not ship a sitemap that is missing every product and blog URL.
  process.exit(1);
});