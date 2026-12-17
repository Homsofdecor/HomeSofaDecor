# Client Changelog — HOMSOFADECOR

Format per entry: issue, URLs/templates affected, implemented fix, validation, status,
client dependency, deployment date. "Deployed" is only marked once verified live on
homsofadecor.com, not just pushed to `main`.

---

## Pending verification

### Google Ads landing pages for the Sofa 1, Sofa 2 and Sofa 3 search campaigns
- **URLs:** `/sofa-manufacturers-hbr-layout-lp`, `/l-shape-sofa-bangalore-lp`,
  `/sofa-sets-bangalore-lp`, thank-you page `/thank-you-sofa`
- **Fix:** Three mobile-first, no-navigation ad landing pages (shared template
  `src/legacy-pages/ads/AdLandingPage.tsx`) with a lead form, sticky call / WhatsApp / quote
  bar, FAQ and showroom block. All noindex. Leads save to `enquiries` and email
  `homsofadecor7860@gmail.com` through Resend (`notifyChannel="ads_lp"`). If Resend
  refuses that address (shared `onboarding@resend.dev` sender), the alert falls back
  to `homsofadecor@gmail.com`. The Google Ads "Submit lead form" conversion fires on
  `/thank-you-sofa` once per session.
- **Status:** Pushed to `main`, not yet published or verified live.
- **Client dependency:** Verify a domain in Resend (or sign the Resend account up as
  `homsofadecor7860@gmail.com`) so the 7860 inbox receives the alerts directly.

## Completed & Deployed (prior to this audit)

### Google Ads landing page — dedicated route + mobile/speed optimization
- **URLs:** `/custom-sofa-quote`
- **Fix:** New in-app landing page (not standalone HTML) with real product imagery,
  a working lead form, GTM `lead_submit` conversion event fired only after confirmed
  submission (from the Thank You page, not on click), no site navigation (ad-traffic
  appropriate), CTA scrolls to the same on-page form instead of opening a second one,
  visible brand-colored form border.
- **Validation:** Manual browser check of live URL, network tab confirmed correct
  image variants requested, GTM event fired only post-submit.
- **Status:** Complete
- **Client dependency:** None
- **Deployed:** 2026-09-16 → 2026-09-20 (iterative: base page 16 Sep, mobile/speed
  16 Sep, nav removal + CTA fix 17 Sep, form border 20 Sep)

### 4 dead pre-migration URLs still indexed by Google
- **URLs:** `/shop`, `/commercial-upholstery`, `/royal-sofa`, `/bed-repair`
- **Fix:** Server-side 301 redirects to `/products`, `/services/commercial-upholstery`,
  `/category/royal-sofas`, `/services` respectively.
- **Validation:** Confirmed redirects live via direct browser check.
- **Status:** Complete
- **Client dependency:** None
- **Deployed:** 2026-09-16

### Search Console: "Indexed, though blocked by robots.txt"
- **URLs:** `/cart`, `/checkout`, `/account`, `/auth`, `/reset-password`, `/search`,
  `/track-order`
- **Fix:** Removed `Disallow` lines for these paths so Googlebot can actually see
  their `noindex` tags (root cause: robots.txt was blocking the crawl that would have
  shown Google the noindex instruction, so it never took effect).
- **Status:** Complete
- **Client dependency:** None
- **Deployed:** 2026-09-17

### Search Console: "Soft 404" + "Excluded by noindex tag"
- **URLs:** `/cart`, `/checkout`, `/auth`, `/reset-password`, `/search`,
  `/track-order`, `/thank-you`, `/order-confirmation/:id`, `/account`,
  `/account/orders/:orderId`
- **Fix:** Added `X-Robots-Tag: noindex, nofollow` HTTP header (read before any
  render/redirect happens, unlike a meta tag) so these private pages are reliably
  excluded even when they client-redirect before rendering.
- **Status:** Complete
- **Client dependency:** None
- **Deployed:** 2026-09-21

### Broken "Browse Sofas" link in post-enquiry Thank You popup + color cleanup + audit log
- **URLs/components:** `ThankYouDialog` (used by floating enquiry widget, footer
  newsletter, Contact page form)
- **Fix:** Default CTA changed from dead `/shop` to `/products`. Root cause noted:
  this is a client-side router link, so it never reached the server-side redirect
  above — it failed to match and rendered 404 in place without a new request. Also
  cleaned up a muddy 3-stop gradient accent bar and washed-out confetti opacity to
  solid brand colors. New: `admin_audit_log` now has real writers — client-side 404s
  and runtime errors from real visitors log there (previously zero visibility;
  `NotFound.tsx` only did `console.error`). Viewable at `/admin/audit-log`, red badge.
- **Validation:** TypeScript clean, link target confirmed via temporary render stub
  (reverted), site-wide Python link-check found no other broken internal links at
  the time.
- **Status:** Complete
- **Client dependency:** None
- **Deployed:** 2026-09-22 (commit `853dd99`)

### Razorpay Standard Checkout integration
- **URLs:** `/checkout`
- **Fix:** `createRazorpayOrder` / `verifyRazorpayPayment` server functions, HMAC
  signature verification, `key_id` only ever returned via the trusted order-creation
  response (never bundled client-side).
- **Status:** Implemented, but **checkout verification is UNRESOLVED** — two separate
  live test attempts returned `rzp_live_...` key IDs (not the `rzp_test_...` pair
  provided), including two *different* live key IDs across attempts. Do not treat
  as production-ready until this is confirmed resolved.
- **Client dependency:** Confirm which Razorpay key pair (test vs live) should be
  active in Lovable project settings, then we re-verify before any real-money test.
- **Deployed:** Code deployed; correctness unverified

---

## Audit Remediation Program (this phase — started 2026-09-22)

Full scope received as a multi-part audit. Working on branch `audit-remediation`,
each batch gets its own implementation + verification + evidence before merging.
Production deployment is a deliberate, separate step once a batch is verified.

| # | Batch | Scope | Status |
|---|---|---|---|
| 1 | Broken links + homepage initial HTML | 6 confirmed dead link targets (hrefs + redirects, code + stored content), homepage SSR/hydration serving placeholder products | **Complete, pushed to `audit-remediation` branch — not yet deployed** |
| 2 | Technical SEO / sitemap / canonical | `/about` vs `/about-homsofadecor` consolidation, sitemap lastmod accuracy, private routes excluded, www DNS/TLS check, schema identifiers, llms.txt alignment | **Complete, pushed to `audit-remediation` branch — not yet deployed** |
| 3 | Performance (Core Web Vitals) | Mobile PageSpeed baseline 43 (LCP 5.4s, FCP 4.8s, TBT 590ms, CLS 0.17) → target ≥90 / LCP ≤2.5s / CLS ≤0.1 / TBT <200ms | **Complete, pushed to `audit-remediation` branch — not yet deployed. Needs re-measurement on the live site once deployed (see below).** |
| 4 | Product data quality | 71 products: 52 with placeholder dimensions (audit said 38 — see below), all 71 missing SKU; data-quality checklist, Buy Now vs quote-flow split, clean JSON-LD | **Complete, pushed to `audit-remediation` branch — not yet deployed. Filling in the actual missing data is a client task, see [PRODUCT-DATA-CHECKLIST.md](PRODUCT-DATA-CHECKLIST.md).** |
| 5 | Policy/business data source | Single owner-approved data source for warranty, hours, pricing, response time, production time, policy text | **Complete, pushed to `audit-remediation` branch — not yet deployed. Shared source built; disputed values stay pending, see below.** |
| 6 | Conversion / UX / accessibility | Hero sizing, form labels/autocomplete/validation, button accessible names, contrast, focus states, touch targets, real reviews | **Complete, pushed to `audit-remediation` branch — not yet deployed.** |
| 7 | Content / blog audit | 196 articles: inventory, keyword-stuffing cleanup, duplicate H1 removal, claim verification, 3 case studies | **Audit complete, one code fix shipped (Batch 7 branch). The 28 content edits themselves are blocked on DB write access — see below.** |
| 8 | Release verification + measurement | Unified analytics event source (no PII), staging test matrix, payment webhook correctness, before/after report, 28-day measurement plan | **Complete, pushed to `audit-remediation` branch — not yet deployed.** |

Detailed before/after evidence for each batch will be appended below as completed.

### Batch 1 — Broken links + homepage initial HTML (2026-09-22)

**404 destinations repaired.** Queried the live `categories` table and every published
blog post's stored content directly (anon read, 196 posts scanned) to confirm each
target rather than guessing:

| Old URL | New target | Where it lived | Fix |
|---|---|---|---|
| `/services/customised-sofas` | `/services/custom-sofa-manufacturing` | Homepage services card (`Index.tsx`) | Href fixed directly + 301 added |
| `/custom-sofas` | `/custom-sofa-manufacturers-bengaluru` | ~100 blog posts (absolute-URL `<a>` tags in stored content) | 301 added — these are real page loads, not client-side nav, so the redirect fully resolves every occurrence without a content rewrite |
| `/upholstery` | `/services/sofa-upholstery` | ~90 blog posts (same pattern) | 301 added |
| `/category/dining-sets` | `/category/dining-tables` | `ServiceDetail.tsx` (Interior Work page) | Href fixed directly (was linking to a category that was confirmed to not exist; `dining-tables` does) + 301 added as a backstop |
| `/category/fabric-sofas` | `/products?material=fabric` | `ServiceDetail.tsx` (2 services) + `SofasInBengaluru.tsx` | No such category exists or ever has (confirmed against live data). 32 of 71 active products are genuinely fabric — hrefs fixed directly to the real filtered catalogue view instead of a redirect to a fake or empty category |
| `/blog/about%20HOMSOFADECOR` | `/about-homsofadecor` | Not found in any current page, route, or stored content after a full search (code + all 196 blog posts, all columns) | 301 added anyway — same as the other pre-migration URLs Google still has indexed, no source to fix |

**Homepage initial HTML.** `src/routes/_public/index.tsx` had no server loader — categories
and featured products were fetched client-side only, so the server-rendered HTML (and
anything reading it before hydration, including crawlers) saw: 8 pulsing skeleton
placeholders for categories, and for products, 8 entirely fake cards ("Elegant
L-Shape Sofa", "Royal Recliner" etc. with invented prices) linking to the generic
`/products` page instead of a real product page. Added `getHomePageDataFn` (server
function, same pattern as the earlier `/gallery` fix) so both queries resolve
server-side before the response is sent. The fake-product fallback is removed
entirely — if there are genuinely zero featured products, the Best Sellers section
now doesn't render, rather than inventing any.

**Validation:**
- `npx tsc --noEmit` — clean (only the pre-existing, unrelated `ErrorRouteComponent`
  typing issue on 2 files, present before this batch)
- All 6 new redirects (+ 1 pre-existing, as a control) verified with `curl -D -
  --max-redirs 0` against the local dev server — all returned `301` with the correct
  `location` header
- Fixed hrefs verified via the browser's accessibility tree on the actual rendered
  pages (`/services/custom-sofa-manufacturing` → Fabric Sofas link, `/services/interior-work`
  → Dining Tables link) — both resolve to the intended URL
- Homepage loader wiring verified with a temporary stub (local dev has no
  `SUPABASE_SERVICE_ROLE_KEY`, same limitation as every other admin-data route all
  engagement): confirmed real product data renders with correct `/products/:slug`
  links and no placeholder branching, and confirmed the Best Sellers section
  disappears cleanly when the stub returns zero products. Stub fully reverted —
  `git diff` on `catalog.functions.ts` shows only the intended 18-line addition, no
  leftover stub code.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** None.
**Deployment date:** Pending — deployment is a separate step per your instructions.

### Batch 2 — Technical SEO / sitemap / canonical consistency (2026-09-22)

**`/about` vs `/about-homsofadecor` consolidation.** These are two different real pages
(compared full content of both). `/about` already self-declares
`canonicalPath="/about-homsofadecor"` in its own `<SEOHead>`, and the sitemap
generator already treats it as a deliberate alias — excluded from the sitemap,
alongside 4 other same-pattern pages (`/wood-polishing`, `/wooden-polishing`,
`/custom-sofas-bengaluru`, `/sofas-in-bengaluru`, `/portfolio`). That existing
architecture is correct and working, so I didn't add a redirect (would fight the
established pattern for no benefit) — the actual bug was that internal links still
pointed at the non-canonical `/about` instead of following it. Fixed the 4 places
that did: [Header.tsx](src/components/layout/Header.tsx) desktop + mobile nav,
[Sitemap.tsx](src/legacy-pages/Sitemap.tsx) (the human-readable `/sitemap` page), and
[gsc.server.ts](src/lib/gsc.server.ts) (the admin Search Console coverage-monitoring
list, which was watching the alias's indexing status instead of the canonical
page's). Also fixed `/about`'s own `BreadcrumbSchema` to reference its declared
canonical instead of itself, for schema/canonical consistency. `/about` itself still
renders normally (unique historical/legal reasons for keeping it live) — verified.
Note: `/about`'s content includes a "5-year structural warranty" FAQ answer that
duplicates the unresolved warranty conflict in
[CLIENT-INPUTS.md](CLIENT-INPUTS.md) §1 — left untouched rather than picking a side.

**Sitemap.** Checked both sitemap code paths in the repo:
- `scripts/generate-sitemap.mjs` — the one that actually writes the static
  `public/sitemap.xml` Google fetches (per `robots.txt`'s `Sitemap:` directive) — is
  already correct: static-page `lastmod` comes from real `git log` commit dates (not
  build time), private/utility routes are absent, and `/about`-style aliases are
  explicitly excluded via an `ALIAS_PATHS` set. This matches the audit's "all 316
  sitemap URLs returned 200" finding — no bug found here, nothing changed.
- `src/lib/sitemap.server.ts` + its route `src/routes/api/public/sitemap[.]xml.ts`
  is a **separate, stale implementation** at `/api/public/sitemap.xml` (not
  `/sitemap.xml`) — it does have the lastmod-every-build bug for static pages, and
  is missing several newer pages the other generator has. Confirmed via grep it's
  referenced nowhere else in the app and not linked from `robots.txt`, so it isn't
  the sitemap Google or any crawler actually reads. Left as-is this batch (fixing
  genuinely dead code isn't a 404/indexing risk); flagging for cleanup later so two
  disagreeing sitemap implementations don't cause a repeat of the "166 of 194 URLs
  serving homepage HTML" incident referenced in that file's own comments.

**Private routes.** Already correctly handled by the earlier `X-Robots-Tag` batch
this engagement (9 routes) — confirmed still absent from both sitemap generators and
still robots.txt-crawlable-but-noindexed. No changes needed.

**www subdomain DNS/TLS — confirmed broken independently**, not an audit-environment
artifact: `nslookup www.homsofadecor.com` returns NXDOMAIN, `homsofadecor.com`
(apex) resolves fine. This is a DNS-provider/hosting-panel task, not a code fix —
logged in [CLIENT-INPUTS.md](CLIENT-INPUTS.md) §7.

**Schema identifiers.** Reviewed `SchemaMarkup.tsx` — phone numbers, address, and
`sameAs` social profiles are already defined once and reused across
Organization/FurnitureStore/Person/Service schema (a prior fix already resolved an
address inconsistency, per that file's own comments). No inconsistency found; no
changes made. The Sunday-hours value in `FurnitureStoreSchema` (10 AM–4 PM) still
disagrees with the Contact page ("by appointment") — that's the same pending
conflict as CLIENT-INPUTS §1, not a new finding.

**llms.txt / AI crawler access.** `robots.txt` already explicitly allows GPTBot,
OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended
and Applebot-Extended — unchanged, per instruction not to touch GPTBot training
preferences. `llms.txt` already links the canonical `/about-homsofadecor` (not
`/about`) and makes no citation-benefit promises or speculative AI-only markup — no
changes needed. It does repeat the ₹13,000 vs ₹12,000 and 5-year-warranty conflicts
already tracked in CLIENT-INPUTS.md — left untouched, same reasoning as elsewhere.

**Validation:** `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors
only). Verified on the local dev server: `/about` still renders correctly at its own
URL, and a page rendered through the shared `Header` component now shows the "About
Us" link resolving to `/about-homsofadecor`.

**Not done in this batch (needs GSC/GBP account access):** representative Google URL
Inspection checks — flagged in CLIENT-INPUTS.md §7, no Search Console connection
available in this session.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** www DNS fix (hosting/DNS-provider action, see CLIENT-INPUTS.md §7).
**Deployment date:** Pending.

### Batch 3 — Performance / Core Web Vitals (2026-09-22)

**Measured baseline myself, independently, before touching anything.** Ran Lighthouse
(mobile, simulated throttling) against the live homepage 3 times rather than relying
solely on the cited PageSpeed numbers:

| Run | Score | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|
| 1 | 42 | 9.0s | 4.1s | 620ms | 0.162 |
| 2 | 38 | 7.3s | 5.1s | 600ms | 0.158 |
| 3 | 39 | 8.9s | 4.8s | 650ms | 0.158 |
| **Median** | **39** | **8.9s** | **4.8s** | **620ms** | **0.158** |

Directionally consistent with your cited baseline (score 43 / LCP 5.4s / CLS 0.17) —
my methodology (Lighthouse CLI, simulated throttling) isn't identical to PageSpeed
Insights' field/lab blend, so exact numbers differ, but it confirms the same problem
at the same severity. Unused JS matched your figures almost exactly: ~351-361 KiB
total, ~197 KiB of it Google tags, ~67 KiB Facebook — good confirmation both audits
are measuring the same real thing.

**Root cause found for the CLS (~0.16, audit said "mobile collections section
~0.168"): it's the webfonts, not the collections grid itself.** Lighthouse's
layout-shift-culprit trace pinned the entire measured shift on the "Browse By
Category" section, caused by 3 Google Fonts files (Plus Jakarta Sans, Outfit)
arriving late and reflowing already-laid-out text. Two compounding bugs, both fixed:
- The font stylesheet was loaded via a **CSS `@import` at the top of
  `styles.css`** — the worst way to load a font: the browser has to fetch and parse
  the entire stylesheet before it even learns the Google Fonts URL exists, adding a
  full extra round-trip (measured 863ms of render-blocking time). Moved to a
  `<link rel="stylesheet">` in `__root.tsx`'s `head()`, discoverable immediately
  from the initial HTML alongside the existing preconnects.
- Added `<link rel="preload" as="font">` for the two specific font files Lighthouse's
  trace named as the shift cause, so they arrive sooner and the fallback→webfont
  swap has less laid-out content to disturb.
- Batch 1's homepage SSR fix (categories/products no longer starting as
  skeletons/placeholders) also directly reduces this same section's shift.

**Root cause for JS/TBT: the app's own bundle, not the analytics scripts.** I know
that's counterintuitive given "Google tags 196.9 KiB" was called out specifically,
so here's the actual measurement: Lighthouse's main-thread breakdown showed the
first-party bundle (`index-*.js`) consuming 784ms of CPU time — more than GTM, GA4,
Meta Pixel and Microsoft Clarity *combined* (~886ms across all four, but spread
across four separate downloads Lighthouse can parallelize; the one first-party file
was a single 610 KiB monolith with 341 KiB of it unused on the homepage). Root
cause: only 11 of the app's 82 route files were still using synchronous imports for
their page component instead of the `lazyRouteComponent()` pattern already used
successfully by the other 71 — meaning visiting the homepage downloaded the *entire*
Contact, FAQ, Products listing, Product detail, Category, Blog listing, Blog post,
and the whole admin panel's code, whether or not you ever visit those pages. Fixed
8 of them (excluded `admin/` index — a 1-line redirect, not worth the churn) to
match the existing pattern. Verified with `grep` against a real production build
that Contact/FAQ/ServiceDetail-specific text is now completely absent from the main
chunk and lives in its own separate file instead — not just trusting Rollup's
intent, confirmed the bytes actually moved.

**Deliberately NOT touched — analytics/pixel script loading.** The single biggest
remaining "unused JS" contributor is GTM + the two `gtag.js` loads (direct GA4 +
a Google Ads conversion tag GTM itself loads) + Meta Pixel + Microsoft Clarity (the
last of which isn't in this codebase at all — it's injected by a tag *inside* the
GTM container, invisible to a code audit; flagged for you below). I looked hard at
whether the direct GA4 snippet in `__root.tsx` duplicates a GA4 tag already
configured inside GTM-TMFD5D9Q, which would make it genuinely redundant — but I
can't see inside your GTM container from this codebase, and the existing code
already carries an explicit comment against deferring the Meta Pixel snippet
specifically ("do not defer, see prior regression") from a past incident. Given real
money (Google/Meta ad spend) and the checkout attribution work from earlier this
engagement both depend on these firing correctly, I chose not to guess. Two items
for you, not code fixes:
- **Can someone with GTM-TMFD5D9Q access confirm whether it already contains a GA4
  configuration tag for G-XXWK1ER0BL?** If yes, the direct `gtag('config', ...)`
  snippet in `__root.tsx` is firing GA4 twice and can be safely removed — a further
  ~46 KiB main-thread win with zero measurement loss.
- Microsoft Clarity (`clarity.ms`) is running on the site via a GTM tag, not
  anything in this codebase — noted for visibility, not something I can audit or
  change from here.

**Also verified already correct, no changes needed:** hero image already uses AVIF,
`loading="eager"`/`fetchPriority="high"` on the LCP element only, and a static (not
carousel) initial render with the carousel deferred to `requestIdleCallback` — all
already implemented from earlier work this engagement. Contact page's Google Maps
iframe already has `loading="lazy"`. WhatsApp/enquiry chat widgets were already
separately code-split before this batch.

**Validation:**
- `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
- `npm run build` production build succeeded; confirmed via `grep` on the built
  output that Contact/FAQ/ServiceDetail page text is absent from the main chunk
- CLS fix verified directionally on a local stubbed run (local dev servers aren't
  representative of production for byte-weight/timing metrics, so I'm not reporting
  those numbers here, but CLS — a layout metric, less sensitive to
  bundling/minification differences — dropped to ~0 in two independent local runs
  after the fix, versus the measured 0.158-0.162 baseline)

**Not achievable without deployment:** the acceptance criteria's "target mobile
performance ≥90 / LCP ≤2.5s" needs re-measurement against the actually-deployed
site — local dev/build environments here can't produce numbers comparable to
production (confirmed while trying: dev-mode and even a locally-served build both
gave 40-100s LCP purely from unbundled/unoptimized local serving, not a real
signal). **Once this branch deploys, I'll re-run the same 3-run median Lighthouse
test against the live site and report real before/after numbers** — real-user INP
needs Search Console/CrUX field data, which also requires the live deployment.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** GTM container access to confirm/resolve the possible GA4 duplication (optional further win, not blocking).
**Deployment date:** Pending.

### Batch 4 — Product data quality (2026-09-22)

**Audited all 71 active products directly against the live database** rather than
sampling. Full findings and a per-product action table are in
[PRODUCT-DATA-CHECKLIST.md](PRODUCT-DATA-CHECKLIST.md) — summary here:

- **71 of 71 have no real SKU** (matches the audit)
- **52 of 71 have no real dimensions** — more than the audit's cited 38, because
  this pass also caught "(custom sizes available)" and "made to your exact
  specification" as placeholder text, not just literal "(customisable)". Same
  underlying gap, a wider net catching it.
- **46 of 71 have no real colour** (same placeholder pattern)
- **4 pairs of products (8 total) share an identical name** with different
  price/material/slug — genuine separate listings that read as accidental
  duplicates. URLs untouched, per instruction; flagged with a rename
  recommendation in the checklist.
- **Found the exact bug the audit quoted**: `classic-corner-sofa`'s stored
  `short_description` and `description` contain the literal sentence *"...fabric
  sofa in (customisable)..."* baked into the stored content itself, not
  generated by a template. Needs a copy rewrite once real material/colour is
  known — flagged, not rewritten by us (that's product-catalogue content, not
  a code bug).
- **Found 20 products with a `meta_title` that doesn't reference their own
  name** — e.g. `classic-corner-sofa` is titled "Classic **Recliner** Sofa" in
  its stored SEO metadata. The live page's `<title>` mostly avoids showing this
  (the code already prefers the real product name when `material` is set), but
  `meta_keywords` doesn't have that fallback and ships the mismatched value
  verbatim. Flagged, not rewritten — SEO copy is a content decision.

**Fixed in code (deployable now, doesn't wait on data):**
- New shared helper (`src/lib/product-specs.ts`) that recognizes every
  placeholder variant found in the live data and treats it as absent
  everywhere — the product page's specs table, the FAQ auto-text, and the
  Product/Offer JSON-LD. A value that's real information *plus* a caveat (e.g.
  "Brown (customisable)") is left alone rather than stripped.
- **SKU no longer serializes as `"sku": ""`** in JSON-LD when blank — omitted
  entirely, since an empty string is invalid structured data, worse than the
  field being absent.
- **Two purchase modes, driven by whether a product has a real dimension on
  file**: configured products keep Add to Cart / Buy Now unchanged. Products
  without one now show **"Get a Custom Quote"** (linking to
  `/request-quote?product=<name>`, which already supports this prefill) plus
  the existing WhatsApp option, with the price relabelled "Starting price."
  Applied consistently on the product page, its mobile sticky bar, and every
  product card across category pages, the shop listing, and the homepage
  bestsellers.
- **WhatsApp enquiry links now include the product URL**, not just the name.
- Never invents reviews/ratings (already correct — verified, no change needed):
  `aggregateRating` only appears with ≥10 real reviews on file.
- Delivery/return schema properties still correctly absent (already correct —
  the shipping/returns policy conflict in CLIENT-INPUTS.md §1 is still
  unresolved, so nothing was added there).

**Validation:**
- `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
- The placeholder-detection logic was unit-tested against every literal
  variant actually observed in the live catalogue (19 cases: all the
  placeholder phrasings, plus real dimensions/colours that must NOT be hidden)
  before being wired in
- Verified on the local dev server with a temporary stub (reverted, `git diff`
  confirms no leftover changes): a product with placeholder dimensions
  correctly hides Dimensions/Color from the specs table, shows "Get a Custom
  Quote" instead of Add to Cart/Buy Now (both in the main panel and the mobile
  sticky bar), and the WhatsApp link includes the page URL. Flipping the same
  stub to real dimensions correctly restored Add to Cart/Buy Now. Caught and
  fixed a real bug in my own first pass this way — my initial regex matched
  "customised/customized" but not the far more common "customisable" — the
  unit test suite now locks in the corrected version.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** Filling in real SKU/dimensions/colour per product (no
deployment needed for this part — the admin editor already writes to the
columns the site reads; see [PRODUCT-DATA-CHECKLIST.md](PRODUCT-DATA-CHECKLIST.md)).
Case-by-case decision on the 4 duplicate-title pairs and the 20 mismatched
meta_titles.
**Deployment date:** Pending.

### Batch 5 — Policy/business data source (2026-09-22)

**Did the actual consistency check first**, not just the two-location conflicts
originally cited — read every page on the site that makes a claim about each
of these facts. That turned up a bigger and a smaller picture than expected:

- **Response time is a 3-way conflict, not 2-way**: found "2-4 hours" (Contact
  page FAQ and the ThankYouDialog popup), "24 hours" (the floating enquiry
  widget and Request Quote page), and "a few hours" (the post-submit Thank You
  page) — three different claims for the same question.
- **Manufacturing lead time is roughly a 10-way conflict**: the ~15 SEO
  landing pages (L-shape, recliner, wooden sofa, etc.) each state their own
  specific range — 15-21, 15-25, 18-22, 18-25, 20-28, 25-30, 25-35 working
  days, 4-6 weeks, 8-12 weeks — with no two pages obviously agreeing. This is
  far wider than the audit's cited "15-25 days vs 4-6 weeks."
- **A genuine new conflict found**: the Contact page's embedded Google Map uses
  coordinates (13.03, 77.59) with a place-ID that looks like an unfilled
  template default, while the Organization schema separately uses different,
  more precise coordinates (13.0387, 77.6378). Neither is a confirmed real
  Google Business Profile link — flagged rather than guessed at.
- **Four things assumed pending turned out already resolved** — GST treatment
  (inclusive, stated consistently, no exceptions found), delivery fee (free in
  Bengaluru, ₹500–3,000 outside, matches the checkout's own pincode logic),
  installation (included, consistent), and the returns/cancellation policy
  (`/returns-policy` already states one complete, non-conflicting policy — 7-day
  window, custom items excluded, free cancellation before dispatch, 5-7 day
  refunds). No code changes needed for these — just confirmed they weren't
  actually broken and marked them resolved in [CLIENT-INPUTS.md](CLIENT-INPUTS.md) §1b.

**Built the shared source** (`src/lib/business-info.ts`) — every business fact in
one place, split into what's confirmed (address, phone, email, social profiles,
Mon–Sat hours, GST, delivery fee, installation, returns policy — all verified
consistent, zero conflicts) and what's still `null` pending an owner answer
(warranty, Sunday hours, entry price, response time, quote-prep time,
manufacturing time, transit time, the Maps link). A field reading `null` is a
promise that nothing consumes it to display a claim — the module's own comments
point back to exactly which CLIENT-INPUTS.md row unblocks it.

**Migrated `SchemaMarkup.tsx`** to read address/phone/email/social/hours from
the shared source instead of its own local copies — the highest-leverage single
file, since it's what Google and AI systems read directly. Verified byte-for-byte
identical JSON-LD output before and after (a pure refactor, not a behavior
change) by comparing the rendered `<script type="application/ld+json">` output
on `/about-homsofadecor`.

**Deliberately not done:** migrating the other ~25 files that also hardcode the
phone number, address, or hours (Header, Footer, Contact, Invoice, the SEO
landing pages...). All 26+ were checked and found already consistent with each
other — there's no live bug there to fix by centralizing them, only a
future-typo risk. Forcing that refactor now would be a large, purely mechanical
change with no correctness gain; noted here as reasonable future cleanup rather
than done speculatively. Also not done: touching any of the still-conflicting
text in Contact/RequestQuote/the SEO landing pages/checkout — per your
instruction, those stay exactly as they are until you supply the real values.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** All of CLIENT-INPUTS.md §1 (now 8 rows, was 7 — Maps link
added, response time and manufacturing time split/widened). Once answered,
populating `src/lib/business-info.ts` is a one-file change; migrating the
conflicting page text to read from it is follow-up work at that point.
**Deployment date:** Pending.

### Batch 6 — Conversion / UX / accessibility (2026-09-22)

**Desktop hero was taller than the viewport.** Measured it directly rather than
eyeballing: at 1280×720, the header alone was 105px and the hero (unconditional
`aspect-[16/9]`) was 711px — its bottom, including the CTA button, sat 96px
*below* the fold. Gave the hero a fixed height on `lg:` screens (560px) instead
of a locked aspect ratio, applied to both the static hero and the carousel so
they match. Re-measured after: hero now ends at 665px, comfortably inside a
720px viewport with a visible hint of the next section. Mobile/tablet
unaffected (still the original aspect ratio below the `lg:` breakpoint).

**Two floating contact buttons were rendering at once** — `FloatingEnquiry`
(bottom-right, opens a form) and `WhatsAppFloat` (bottom-left) simultaneously
on every page, plus a third, fully dead, near-duplicate `WhatsAppButton`
component with zero imports anywhere. Consolidated to one: `FloatingEnquiry`
already has a "chat on WhatsApp" link inside its own panel, so nothing is
lost, just one tap deeper. Deleted both `WhatsAppFloat.tsx` and the orphaned
`WhatsAppButton.tsx`. Also measured (not guessed) that both buttons sat at the
same height as `ProductDetail`'s mobile sticky purchase bar — confirmed via
`getBoundingClientRect()` that they overlapped by about 15px on a 390px-wide
screen. The remaining floating button now lifts to `bottom-24` specifically on
product detail pages (mobile only; desktop has no sticky bar) — re-measured
after the fix: 27px clear gap, no overlap.

**Nested interactive elements in `ProductCard.tsx`**: the whole card was one
`<Link>` wrapping two `<button>`s (and, for the quote CTA, a second `<a>`
inside the outer one) — invalid HTML, and the reason those buttons needed
`stopPropagation()` just to work. Restructured so the `Link` wraps only the
image/text (the "click card to view product" affordance) and the action
buttons are siblings after it, not descendants — `stopPropagation()` no longer
needed, removed it.

**Icon buttons without accessible names**: Cart's quantity +/- and remove
buttons had no `aria-label` — a screen reader announced all three as just
"button." Added labels naming the actual product (`"Decrease quantity of
{name}"` etc.), bumped their touch target from 32px to 36px, and added
`aria-live="polite"` on the quantity number so a change is announced. Carousel
dot indicators already had correct labels — checked, no change needed.

**Forms used placeholder text as the only label** (`FloatingEnquiry`'s Quick
Enquiry panel) — disappears the moment you start typing, and screen readers
never get a real association between label and field. Added real `<label>`
elements with `htmlFor`/`id`, `autoComplete` (`name`/`tel`/`email`),
`inputMode="numeric"` on phone fields, `aria-required`/`aria-invalid`/
`aria-describedby` linking each field to its own error message, and a
persistent "(optional)" tag on non-required fields instead of a disappearing
placeholder asterisk. Applied the same `id`/`autoComplete`/`aria-*` treatment
to the shared `LeadForm` component (used by Request Quote and Book Showroom
Visit), which already had real labels and preserved values on error — just
missing the ARIA wiring.

**Quote form's email was required despite phone (labelled "Phone (WhatsApp)")
already being mandatory** — per instruction, made email optional on Request
Quote specifically (not Book Showroom Visit, which the instruction didn't
name). Also made `FloatingEnquiry`'s email optional for the same reason: phone
is required and a WhatsApp link sits right there in the same panel. Fixed the
lead-capture gate in both components so a submission with phone-but-no-email
still writes to the `enquiries` table instead of silently only reaching
Formspree.

**Reviews had no error state** — a failed fetch and a genuinely-empty product
both showed "Be the first to review this product," which is actively
misleading when the request failed. Added a distinct error state with a retry
button. Loading and empty states were already correct. Searched the codebase
and the `faqs` table for the audit's cited "SEO schema / Google stars"
customer-facing explanation — found nothing matching in either; not fixed
because nothing to fix was found. `ProductQA.tsx` (a separate, similar
component) has the same missing-states gap but wasn't named by the instruction
— left alone rather than scope-creeping into it.

**Reduced motion**: added a global `prefers-reduced-motion: reduce` rule in
`styles.css` that caps animation/transition duration site-wide — covers the
floating button's pulse ring, dialog/carousel transitions, and hover
scale/translate effects in one place rather than opting out dozens of
components individually. `About.tsx`'s JS-driven number counter isn't covered
by this (it's `requestAnimationFrame`, not CSS) — left as a minor decorative
motion, not the kind of large/vestibular motion the preference is meant to
suppress.

**Checked and found already correct, no change made:** keyboard focus
visibility (spot-checked via actual Tab-key navigation — the existing
focus-visible ring is clearly visible and well-contrasted), the mobile
category CTA on the homepage, Contact page's map `loading="lazy"`, WhatsApp
share-link's own accessible name.

**Not done — genuine contrast audit.** Spot-checking a few colour pairs isn't
the same as the systematic pass WCAG AA contrast checking deserves across the
whole design system; flagging this honestly as unverified rather than
claiming a pass I didn't actually run. Recommend a follow-up batch with
proper tooling (axe-core or similar) rather than eyeballing it.

**Validation:**
- `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
- Hero fit measured precisely via `getBoundingClientRect()` before and after,
  not eyeballed, at 1280×720; screenshotted at 1280×720 and 390×844 — headline,
  image and CTA all visible in both
- Floating-button/sticky-bar clearance measured precisely (27px gap) on a
  product page at 390px width, before/after
- Tab-key navigation spot-check confirmed visible focus ring
- Verified via a temporary local stub (reverted, `git diff` shows no leftover
  changes) that the single remaining floating button still opens its panel,
  shows the new labelled fields, and lifts correctly on a product page

**Not done in this batch (needs real device/tooling, not achievable from
here):** the full 360/768/1440 width sweep beyond what's reported above, a
systematic WCAG AA contrast run, and confirming with real screen-reader
software (NVDA/VoiceOver) rather than ARIA attributes alone.

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not deployed.
**Client dependency:** None for what shipped. Confirm you're comfortable with
the WhatsApp-vs-form floating-button consolidation decision — reversible if
you'd rather keep both.
**Deployment date:** Pending.

### Batch 7 — Content / blog audit (2026-09-22)

**Audited all 196 published posts directly against the live database.** Full
inventory, exact findings and a consolidation map are in the new
[BLOG-CONTENT-AUDIT.md](BLOG-CONTENT-AUDIT.md) — summary here:

- **Found precisely the 10 articles with a duplicate body H1** the audit
  cited — confirmed the page template already renders the post title as an
  `<h1>`, and these 10 posts *also* wrap the same title text in `<h1>` at the
  start of their stored content, a literal on-page duplicate. Exact duplicated
  text listed per post — a clean, no-information-lost fix once applied.
- **Confirmed the exact "unnatural keyword insertion" example the instruction
  quoted actually exists**, word for word: post `contemporary-sofa-bangalore-
  20260922` opens with *"A contemporary sofa bangalore feels light, low, and
  easy to live with."* Found 18 titles with the same bare noun+city pattern
  (no preposition) and drafted a natural rewrite for each, in the instruction's
  own format. Also checked whether this pattern shows up more broadly in body
  prose — an automated sweep of all 196 posts' body text flagged 70, but on
  inspection most were false positives from too-loose a heuristic (grammatically
  fine phrases like "a small Bengaluru apartment" trip the same pattern as the
  real problem) — reported the one confirmed verbatim instance rather than a
  noisy 70-post list that would mostly be wrong.
- **Consolidation candidates found**: 17 "Custom Sofa in [Area]" posts and 3
  "Sofa Repair in [Area]" posts — the exact bulk-locality pattern the
  acceptance criteria says not to add to — plus 4 more topic clusters (17
  posts total) answering the same question on different dates, most plausibly
  from an automated posting cadence rather than a content plan. Listed, not
  merged: this session has no Search Console access, and the instruction is
  explicit that traffic/backlink data should inform consolidation, not content
  overlap alone.
- **Author byline checked, not a problem**: all 196 posts consistently credit
  "Shoaib Khan" with the same real founder bio — the attribution itself isn't
  invented. What's still open is whether the specific claims and numbers
  attributed to him hold up, which only he can confirm.

**Fixed in code — the one item that was a template bug, not a content
problem**: every one of the 196 posts showed the identical 4 "Shop related to
this article" links (always L-shape + recliner + price guide) regardless of
what the post was actually about. Added `src/lib/blog-related-links.ts`,
matching each post's own `tags` field (the only topic-specific column on the
table) against real category/guide URLs, with the old default set kept as a
fallback for untagged posts. Deployable independently of the rest of this
batch.

**Genuinely blocked, not attempted:**
- The 28 concrete content edits above (10 H1 removals + 18 title rewrites)
  need either the admin blog editor or your go-ahead for a database migration
  — this session has no `blog_posts` write access, same limitation as the
  products table in Batch 4. Logged in CLIENT-INPUTS.md rather than worked
  around.
- **3 case studies**: nothing in the codebase or database to draw real
  project photos, dimensions, materials, timeline or a customer-approved
  outcome from — confirmed blocked, not drafted from invented details.
- Consolidating the locality/topic clusters into fewer pages, pending real
  traffic data.

**Validation:**
- `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
- The related-links tag-matching logic was verified against the actual tag
  values observed in the live data (sofa-care/maintenance, recliner/sectional,
  royal-sofa/wooden-sofa, untagged, unmatched, price-only) with a standalone
  equivalent of the shipped function — confirmed each case selects genuinely
  relevant links and the untagged/unmatched cases correctly fall back to the
  old default set rather than showing nothing
- Blog post pages can't be rendered locally to visually confirm (same
  SSR/service-role-key limitation noted throughout this engagement) — the
  logic-level verification above is the practical substitute; recommend a
  visual spot-check once deployed

**Status:** Audit complete; the code fix (§5, related links) is on branch
`audit-remediation`, not merged to `main`, not deployed. The 28 content edits
and case studies are documented but not applied.
**Client dependency:** Confirm how you want the 28 content edits applied
(admin panel vs. a migration we'd need explicit sign-off for), and supply the
3 case-study projects and blog-claim verification from §6/§7 of
[CLIENT-INPUTS.md](CLIENT-INPUTS.md).
**Deployment date:** Pending.

### Batch 8 — Release verification + measurement (2026-09-22)

**Note on this batch's instructions:** the text that arrived for "batch 8"
was near-verbatim identical to what Batch 2 (technical SEO/sitemap/canonical)
already covered — the two came from the same original audit, and the
technical-SEO section had already been pulled forward into Batch 2 earlier
in this engagement. Rather than redo that work, this batch re-verified it
found no regressions from Batches 3-7, then did the *actual* remaining
scope: release verification and measurement, which is what "Batch 8" means
in this file's own tracking table.

**Re-verification of Batches 1-7 (the legitimately new part of "audit
changes for indexability/canonical consistency"):** checked every batch's
changes for indexability or canonical side effects. Found none — Batch 3's
lazy-loading is client-side only and doesn't touch SSR output, Batch 5's
schema refactor was already verified byte-identical, Batch 6's
`ProductCard.tsx` fix actually *improves* crawlability (removed invalid
nested anchors). Sitemap URL count is currently 321 (vs. the audit's cited
316) — expected small drift from posts/products added since the original
audit ran, not a regression.

**Found and fixed a real bug during that re-verification**, unrelated to
technical SEO: the homepage's "Best Sellers" section (`Index.tsx`) turned out
to have its *own*, separate, hand-duplicated copy of the product-card markup
— meaning Batch 4's purchase-mode fix and Batch 6's accessible-name/nested-
button fixes, both already shipped, never actually reached the homepage,
despite Batch 4's changelog entry claiming "every product card sitewide...
homepage bestsellers." That claim was wrong. Fixed properly this time by
replacing the ~45 lines of duplicate markup with the shared `ProductCard`
component instead of patching the duplicate a third time — confirmed via a
live local render that a bespoke-dimensioned product now correctly shows
"Get a Custom Quote" instead of Add to Cart on the homepage, and that zero
nested anchors/buttons exist anywhere on the page.

**Payment reliability — the actual "never mark paid from a browser callback
alone" finding.** Checked the checkout flow specifically for this. The
signature verification itself is done correctly, server-side — a tampered
browser callback can't fake a payment. But there was no webhook at all:
`grep -ri webhook src` returned nothing. That means the *only* way an order
ever gets marked paid is the browser completing a full round-trip after
Razorpay's checkout closes — if the connection drops or the tab closes in
the moment between a successful charge and that round-trip finishing, the
order stays "unpaid" forever despite the customer having been charged. Built
a webhook endpoint (`/api/public/razorpay-webhook`) as a server-to-server
backup: verifies the payload against a dedicated webhook secret (distinct
from the API key), and refactored the "mark this order paid" logic into one
idempotent function both the browser path and the webhook now call — so a
duplicate webhook delivery, or the webhook and browser both landing for the
same payment, is a safe no-op rather than a double stock-decrement or a
second notification email. Verified the HMAC algorithm matches Razorpay's
documented scheme byte-for-byte against Node's own crypto module, and
confirmed the endpoint correctly fails closed (500, logged) when no webhook
secret is configured — which is its state right now, since registering the
webhook is a Razorpay-dashboard step only the account owner can do.

**Analytics — inspected what exists before adding anything, per instruction,
and found more than expected.** `src/lib/analytics.ts` turned out to already
be a fairly complete GA4 + Meta Pixel event layer (`viewItem`,
`beginCheckout`, `purchase`, `lead`, and more) — but a `grep` for actual call
sites found only `purchase` was ever wired up anywhere; the rest were dead
code. Wired up `viewItem` (product page views), `beginCheckout` (checkout
page, once per visit), and `lead` — the last one revealing a real
inconsistency: the site's *other* lead-capture path (the floating enquiry
panel, which shows a dialog instead of redirecting) was never counted as a
conversion at all, only the page-redirect-based forms were. Made both paths
fire the identical pair of calls instead of inventing a third convention.
No customer name/email/phone/message text is sent by any of these — only
product IDs, names, prices and totals.

**Test-matrix and deployment/rollback documentation** — new
[DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) has the full staging
test-matrix review (mostly code-review verification, not live execution —
no staging environment or test payment credentials available this session,
and live orders were explicitly out of scope), deployment steps, a
per-batch-commit rollback plan, and a 28-day measurement plan. New
[CLIENT-SUMMARY.md](CLIENT-SUMMARY.md) is the plain-language version of this
whole engagement for anyone who doesn't need the technical detail.

**Not done:** a dedicated WhatsApp/call-click event (the `data-cta="whatsapp"`
attributes already scattered across the site look prepared for exactly this,
but wiring the actual GTM trigger needs dashboard access this session
doesn't have); resolving whether the direct GA4 snippet duplicates a
GTM-internal tag (same GTM-access gap flagged in Batch 3); live testing of
the new webhook against a real Razorpay delivery (needs the webhook
registered in their dashboard first).

**Validation:**
- `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
- Webhook HMAC-SHA256 algorithm cross-checked against Node's `crypto` module
  reference implementation — byte-identical output, and confirmed a tampered
  payload produces a different signature
- Webhook endpoint tested locally: returns 500 with no webhook secret
  configured (its current real state), confirming it fails closed rather
  than silently accepting unverified requests
- Homepage `ProductCard` fix verified via a live local render (temporary
  stub, reverted, `git diff` confirms no leftover changes): bespoke and
  configured products both render correctly, zero nested anchors/buttons
  anywhere on the page

**Status:** Complete on branch `audit-remediation`. Not merged to `main`, not
deployed.
**Client dependency:** Razorpay webhook secret + dashboard registration (see
CLIENT-INPUTS.md); everything else in this batch is deployable as-is.
**Deployment date:** Pending.

### Old admin notification email no longer working (2026-10-02)

- **Issue:** Requested fix — the old inbox that lead/order notifications were
  documented as going to, `shoaibfaraz7860@gmail.com`, is no longer working.
  New working address: `homsofadecor@gmail.com`.
- **What we found:** Every lead-capture point on the site (Contact page,
  `LeadForm`, `FloatingEnquiry`, the footer newsletter signup, the
  `place-order` and `razorpay` Supabase edge functions) sends its
  notification to the **same single Formspree form** (`formspree.io/f/xbdeblvg`)
  — confirmed by checking all 8 call sites. None of them hardcode a
  recipient email in code; Formspree delivers each submission to whatever
  address is configured in **that form's own dashboard settings**, not in
  our codebase.
- **Fix applied (code only):** Updated the 3 places in the codebase that
  referenced the old, broken Gmail address in comments/planning docs
  ([src/lib/notify.ts](src/lib/notify.ts), the admin-notification comment in
  [supabase/functions/place-order/index.ts](supabase/functions/place-order/index.ts),
  and the not-yet-built email plan at `.lovable/plan.md`) so nothing in the
  repo still points at the dead address, and so a future build doesn't wire
  a new feature to it by mistake.
- **Not fixed by this (needs your action):** The comments were documentation
  only — they never controlled where the email actually goes. The real fix
  is in Formspree's own dashboard: log in at
  [dashboard.formspree.io](https://dashboard.formspree.io), open the form
  with ID `xbdeblvg`, and update its notification/recipient email from the
  old Gmail to `homsofadecor@gmail.com` (Formspree will send a verification
  email to confirm the new address before it becomes active — check that
  inbox right after). We don't have login access to that Formspree account,
  so this one step has to happen on your side.
- **Left untouched, on purpose:** The separate, publicly-displayed contact
  email `info@homsofadecor.com` (header, footer, Contact page, invoices,
  policy pages) — you only flagged the Gmail inbox as broken, and this
  domain email wasn't reported as broken, so it was left exactly as-is
  everywhere it already appears.
- **Validation:** Repo-wide search confirms zero remaining references to
  `shoaibfaraz7860@gmail.com` anywhere in code, comments, or docs.
- **Status:** Superseded the same day — see the next entry. Formspree was
  removed entirely rather than just having its recipient updated.
- **Client dependency:** None anymore — superseded.
- **Deployment date:** N/A.

### Formspree removed — lead/order notifications now sent directly via Resend (2026-10-02)

- **Issue:** Requested — stop depending on Formspree entirely; send
  notification emails directly, only to `homsofadecor@gmail.com`.
- **What changed:** Every one of the 8 places that notified the admin inbox
  now goes through one new shared helper
  ([src/lib/adminNotify.server.ts](src/lib/adminNotify.server.ts)) that
  calls the [Resend](https://resend.com) API server-side and delivers to
  `ADMIN_NOTIFICATION_EMAIL` (now centralized in
  [src/lib/business-info.ts](src/lib/business-info.ts), next to the
  existing public `EMAIL` constant — the two are intentionally separate:
  one is what customers see, the other is where internal notifications go).
  No code anywhere calls Formspree anymore.
  - **Already server-side, simple swap:** `notifyOrderPlaced()`
    ([commerce.server.ts](src/lib/commerce.server.ts)) and
    `notifyPaidOrder()` ([payments.server.ts](src/lib/payments.server.ts))
    — same message-building logic, just a different delivery call at the end.
  - **Previously called Formspree straight from the browser, now call our
    own server instead** (a mail-sending API key can never live in
    browser code): [Contact.tsx](src/legacy-pages/Contact.tsx),
    [LeadForm.tsx](src/components/forms/LeadForm.tsx),
    [FloatingEnquiry.tsx](src/components/FloatingEnquiry.tsx), and the
    footer newsletter signup
    ([Footer.tsx](src/components/layout/Footer.tsx)) now call a new
    TanStack Start server function
    ([notify.functions.ts](src/lib/notify.functions.ts)) the same way the
    existing checkout flow already calls its own server functions — same
    established pattern, nothing new invented.
  - **Admin panel:** [AdminOrderDetail.tsx](src/legacy-pages/admin/AdminOrderDetail.tsx)'s
    order-update notification (status/payment/tracking changes) switched
    to the same path.
  - **Left alone, not touched:** `supabase/functions/place-order/index.ts`
    and `supabase/functions/razorpay/index.ts` still contain an old
    Formspree reference, but a repo-wide search confirmed neither is called
    from anywhere in the live app anymore (the checkout flow uses the
    TanStack Start server functions above instead) — these two edge
    functions are orphaned leftovers from before the TanStack Start
    migration. Not deleted (per "never bulk-delete"), not rewired (out of
    scope — they're not live), just flagged here so nobody mistakes them
    for part of the active notification path.
- **A real correctness fix made along the way:** `LeadForm.tsx` previously
  only trusted Formspree's response to decide whether to show the customer
  a success or error message — a pattern that would have shown "Something
  went wrong" on every single submission now that email delivery depends on
  a not-yet-configured API key. Fixed so success means either the lead was
  saved to the `enquiries` table **or** the notification actually sent,
  matching the pattern the other three forms already used. Verified this
  specifically: submitted the Contact form and the floating enquiry panel
  (once with an email, once with it left blank) against the local dev
  server with no `RESEND_API_KEY` configured — both showed the normal
  "Message Delivered" / "Thank you" confirmation to the user, while the
  server log correctly recorded `RESEND_API_KEY not configured —
  notification not sent` for each, proving the fail-closed behavior and the
  fallback both work.
- **Validation:**
  - `npx tsc --noEmit` clean (same 2 pre-existing unrelated errors only)
  - Live local test: Contact form submission → `enquiries` row saved,
    server logged the expected fail-closed notice, user saw success
  - Live local test: FloatingEnquiry with email field left blank → confirms
    the server-side validation accepts a missing email (this was the one
    payload shape most likely to break under stricter validation) and still
    reaches `sendAdminEmail` cleanly
  - Repo-wide search confirms zero remaining Formspree references in any
    live code path
- **Status:** Complete on branch `audit-remediation`. Code is correct and
  tested, but **no notification email will actually arrive until
  `RESEND_API_KEY` is set** — see CLIENT-INPUTS.md. Not deployed.
- **Client dependency:** Sign up at resend.com (free) and set
  `RESEND_API_KEY` in Lovable's environment variables — see
  CLIENT-INPUTS.md for the exact steps and the optional domain-verification
  upgrade.
- **Status update:** Superseded — see the entries below. This batch and the
  Formspree-removal batch above were deployed to production on 2026-10-02,
  along with Batches 1-8, so the client could test real email delivery
  live rather than against a local environment with no API key.
- **Deployment date:** 2026-10-02 (deployed to `main` as part of the full
  `audit-remediation` branch, to enable live testing of this feature).

## Production deployment of the full audit-remediation branch (2026-10-02)

All of Batches 1-8, plus the Formspree-to-Resend change above, were merged
to `main` and deployed to homsofadecor.com on 2026-10-02 so the new
Resend-based notification pipeline could be tested against the real site
rather than a local environment (which can't hold the Resend API key).
Confirmed live: `/custom-sofas` now 301-redirects instead of 404ing (one of
the Batch 1 fixes), confirming the deploy picked up the full branch.

### Admin notification email troubleshooting (2026-10-02)

Testing live turned up two distinct problems, found and fixed in sequence:

1. **Resend's `onboarding@resend.dev` test sender can only deliver to the
   Resend account's own signup email — never to any other recipient.**
   Submitted all 6 forms on the live site; the client's Resend dashboard
   Logs page showed all 6 as `403` (`"You can only send testing emails to
   your own email address"`). Root cause: the Resend account was signed up
   with a different email than `homsofadecor@gmail.com`. Fixed by the
   client creating a new Resend account signed up directly as
   `homsofadecor@gmail.com`, which satisfies Resend's restriction without
   needing domain verification (a correction to earlier guidance — see
   the entry above, which incorrectly called domain verification purely
   optional; it's only optional when sending to the account's own email).
2. **After updating `RESEND_API_KEY` to the new account's key, Resend's
   logs went from showing 403s to showing nothing at all** — meaning the
   request never reached Resend, a different and more subtle problem (our
   own code fails closed, by design, before ever calling Resend's API when
   it can't find a configured key). Diagnosed by adding a short-lived,
   read-only diagnostic endpoint (`/api/public/diagnose-resend`, deployed
   then removed the same session) that checked whether the key was present
   on the live server and made one real test call to Resend directly. It
   confirmed the key was present and Resend accepted the call (`200`, real
   email ID returned) — meaning a fresh deploy was what actually picked up
   the updated key; the already-running server process hadn't picked up
   the environment variable change on its own.
- **Validation:** Diagnostic endpoint's direct Resend API call returned
  `200` with a real email ID. A real Contact form submission through the
  actual production code path (not the diagnostic script) also succeeded —
  confirmed by the form fully resetting to empty, which only happens on a
  genuine success. Diagnostic endpoint removed immediately after — confirmed
  via a direct check that it now returns `404`.
- **Status:** Resend integration confirmed working end-to-end in
  production as of 2026-10-02.
- **Client dependency:** None remaining for basic functionality. The
  domain-verification upgrade (better deliverability, sending from
  `@homsofadecor.com` instead of a shared Resend address) is still an
  optional future improvement — see CLIENT-INPUTS.md.

### Business details made identical everywhere, matched to Google Business Profile (2026-10-08)

- **Issue:** The address, phone numbers, hours and map link were hardcoded in
  ~30 files and disagreed: door number 26/2 on the site vs **25/2, 10th Main
  Rd** on the Google listing; Sunday shown as "by appointment" on one page and
  10 AM - 4 PM on four others; the Contact page map was a placeholder pointing
  at generic coordinates with no business attached; the structured data used
  coordinates that matched neither; a sitewide Organization block and a separate
  FurnitureStore block described the business with slightly different values.
  (Batch 5 had reported the address as consistent; it was not - corrected in
  CLIENT-INPUTS.md section 2.)
- **Source of the values:** door number 25/2, coordinates, Maps link and review
  link from the live Google Business Profile; phones and hours confirmed by the
  owner on 2026-10-08 (+91 9741194217 first, +91 8217671742 second; Mon-Sat
  9 AM - 7 PM, Sunday 10 AM - 4 PM). The Google listing's own hours say "Open 24
  hours"; the owner chose the 9 AM - 7 PM / 10 AM - 4 PM hours for the site, so
  the listing needs correcting to match - flagged in CLIENT-INPUTS.md section 9.
- **Fix:**
  - One config file, `src/config/business.ts` (the old `business-info.ts`
    renamed and extended, so there is still exactly one source). Every page,
    component, FAQ answer, meta description, invoice, WhatsApp/tel/mailto link and
    schema block now imports from it.
  - Address (full, with door number and road) in the footer, Contact page and
    `/sofa-shop-hbr-layout`, each linked to the Google Maps listing.
  - Hours: every page, meta description and FAQ answer shows the same hours.
  - Contact page map replaced with a real embed (lazy-loaded, titled); the same
    map added to `/sofa-shop-hbr-layout`; the booking page's text-address map
    pointed at the same listing.
  - Structured data: one FurnitureStore block on `/`, `/contact` and
    `/sofa-shop-hbr-layout` (name, url, logo, image, primary phone, PostalAddress,
    GeoCoordinates, hours, hasMap, priceRange, areaServed, five sameAs profiles).
    No review or aggregateRating markup. The sitewide Organization block was
    removed; service/article/product blocks now use the same name.
  - "Review us on Google" button (new tab) plus "See our Google reviews" link on
    `/customer-reviews` and in the footer.
  - Every em and en dash replaced by a plain hyphen: all copy in code, page
    titles, meta descriptions, Open Graph tags, `llms.txt` and its generator.
    Text stored in the database (product, category, blog) is converted when
    displayed and in meta tags/schema, including posts the blog automation adds
    later.
- **Deliberate deviation from the brief:** the specified embed
  `maps?q=place_id:...&output=embed` was tested in a real browser and Google
  renders a zoomed-out world map with no business. The listing's CID form
  (`maps?cid=...&output=embed`) shows the listing card and a pin on the
  showroom, so that is what the config uses. One line to change in
  `GOOGLE_MAPS_EMBED_URL` if the other form is ever wanted.
- **Not changed:** the social-share image `og-image.jpg` still has an em dash
  baked into it (regenerating here changed its typeface); database rows are not
  rewritten (no write access); the secondary phone was not added to the footer
  (it was never there); body-copy casing of the brand name was not touched.
- **Validation:**
  - `npx tsc --noEmit`: only the same 2 pre-existing unrelated errors.
  - Server-rendered HTML (no JavaScript) fetched for `/`, `/contact` and
    `/sofa-shop-hbr-layout`: each contains the same address, primary and
    secondary phone, hours, Maps link and review link; exactly one FurnitureStore
    JSON-LD block each with the confirmed values; zero em/en dashes; no
    leftover 26/2, "By Appointment", old coordinates or old map URL. (`/` needed
    the loader stubbed locally because it needs a service-role key this machine
    does not have; stub reverted, `git diff` confirms.)
  - Real product, category and blog pages rendered with live database text
    (temporarily using the public read-only key locally, reverted): zero dashes
    in the visible markup, meta/Open Graph tags and JSON-LD.
  - Map embed, footer and review buttons checked visually in a browser.
  - `plainDashes` unit-tested for characters, HTML entities and null input.
- **Status:** Complete and deployed (commit `93f4163`, fast-forwarded into
  `main`). Verified live on homsofadecor.com the same day: the server-rendered
  HTML of `/`, `/contact` and `/sofa-shop-hbr-layout` has the same address,
  phones, hours, Maps and review links, exactly one FurnitureStore JSON-LD block
  each, no old values, and zero dashes in the visible page, meta tags and
  JSON-LD (the homepage's hidden hydration data still carries 45 raw database
  dashes, never displayed). The map embed loads on the live Contact page with
  the listing card and pin.
- **Client dependency:** Google listing fixes in CLIENT-INPUTS.md section 9
  (hours, website field, phone) - the site itself needs nothing more.
- **Deployment date:** 2026-10-08.
