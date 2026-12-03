# Product Data-Quality Checklist — HOMSOFADECOR

Audited all 71 active products directly against the live database on 2026-09-22.
This file is the actionable version of that audit: exactly what's missing per
product, so it can be filled in through the admin product editor without
guessing. Nothing here was inferred from photos or invented — see
[CLIENT-INPUTS.md](CLIENT-INPUTS.md) §3 for the policy on that.

## What "real" data looks like per product

A product is only data-complete when every one of these is a genuine value, not
a placeholder:

- [ ] **Unique model/variant identity** — a name that doesn't collide with another
      active product (see duplicates below)
- [ ] **Internal SKU** — currently blank on all 71 products
- [ ] **Base width × depth × height, with units** — the standard/entry
      configuration's real measurement, not "(customisable)" or "custom sizes
      available"
- [ ] **Seating capacity** — present on all 71, generally fine
- [ ] **Chaise orientation** (where applicable — L-shape/corner/sectional only)
- [ ] **Material / frame / foam specification**
- [ ] **Colour choice(s)**
- [ ] **Real product photos** (not a shared placeholder image)
- [ ] **Price basis** — fixed price vs "starting from" vs made-to-order estimate
- [ ] **Stock status** — ready-to-ship vs made-to-order, and lead time
- [ ] **Applicable warranty** — present on all 71, but see the conflict in
      CLIENT-INPUTS.md §1 (5-year vs 2-year) before treating it as final

## How the site now behaves with incomplete data (already shipped, Batch 4)

Rather than wait for 71 products' worth of missing data, the site was changed to
handle the gap honestly instead of hiding it:

- **Placeholder text is never shown or serialized.** "(customisable)",
  "Customizable", "custom sizes available", "made to your exact specification"
  and blank/null are all treated as *no data*, everywhere — the specs table on
  the product page, and the Product/Offer JSON-LD sent to Google. A partial real
  value with a caveat attached (e.g. "Brown (customisable)", "Approx 220 × 95 ×
  90 cm (custom sizes available)") is kept as-is — there's real information in
  it, so it isn't ours to strip.
- **SKU is omitted from JSON-LD when blank**, instead of the previous behaviour
  of serializing `"sku": ""` — an empty string is invalid structured data, worse
  than the field being absent.
- **Two purchase modes, based on whether real dimensions are on file:**
  - A product **with** a real base dimension shows Add to Cart / Buy Now, same
    as before — it's a fixed, ready-to-order configuration.
  - A product **without** one (52 of 71 today) shows **"Get a Custom Quote"**
    instead, linking to `/request-quote?product=<name>` (prefills the quote
    form), plus the existing WhatsApp enquiry option. The price shown is
    labelled "Starting price" with a note that it's confirmed on the quote.
  - This applies on the product page, its mobile sticky bar, and every product
    card across category pages, the shop listing, and the homepage.
- **WhatsApp enquiry links now include the product URL**, not just the name, so
  a reply can click straight through to what the customer is asking about.

This means the catalogue is honest *today*, before any of the data below is
filled in — nobody is being sold a fixed-price item whose real size isn't
actually fixed. Filling in the missing data below simply moves more products
from the quote flow into direct Buy Now, which is a real UX and conversion
upgrade once it happens, not a correctness fix.

## Data-quality bugs found (not data-completeness — actual bugs)

- **`classic-corner-sofa`'s stored `short_description` and `description` both
  contain the literal placeholder text as running prose**: *"Classic Corner
  Sofa — multi-seater fabric sofa in (customisable), crafted by..."* — this is
  the exact sentence the original audit quoted. This isn't a UI bug, the broken
  text is baked into the stored content itself. Needs a rewrite in the admin
  editor once the real material/colour is known — we didn't rewrite stored copy
  ourselves.
- **20 products have a `meta_title`/`meta_description` that doesn't reference
  the product's own name** (flagged `⚠️ meta_title may not match product` in the
  table below) — e.g. `classic-corner-sofa`'s stored meta title is *"Classic
  **Recliner** Sofa | Buy in Bengaluru"*, for a product that is not a recliner.
  Where the product's `material` field is set, `ProductDetail.tsx` already
  generates the page's actual `<title>` from the product name instead of using
  this stale value, so the mismatch mostly doesn't reach the live page — but
  `meta_keywords` has no such fallback and does use the stored value verbatim.
  Left untouched: rewriting 20 products' SEO metadata is a content decision, not
  a code fix, and belongs with whoever owns product copy.

## Duplicate product titles (4 pairs, 8 products)

These share an identical name but are different listings — different price,
material, or slug — which reads as a data-entry duplicate to a customer even
though the underlying products differ. Per your instruction, URLs were **not**
touched. Recommend the admin editor renames the *display* name only (e.g. by
material) so customers and search results can tell them apart:

| Name | Slug A | Slug B | How they actually differ |
|---|---|---|---|
| Ducati Corner Sofa Set | `ducati-corner-sofa-set` (₹62,000) | `ducati-corner-sofa-set-2` (₹54,000) | Price; B has a colour note ("Brown"), A has none |
| L Shape Sofa | `l-shape-sofa-3` (₹49,000, Leatherette) | `l-shape-sofa-4` (₹48,000, Fabric) | Material, price, seating (7+ vs 6) |
| L Shape Sofa Cum Bed | `l-shape-sofa-cum-bed` (₹64,000) | `l-shape-sofa-cum-bed-2` (₹64,000) | Same price; different photos/slugs only — genuinely worth checking these aren't an accidental double-entry rather than real variants |
| L-Shape Sofa | `l-shape-sofa` (₹57,000, Leatherette) | `l-shape-sofa-2` (₹49,000, Fabric) | Material, price, seating (7+ vs 6) |

## Full per-product status (71 products, audited 2026-09-22)

Note: this table found more gaps than the original audit's "38 products" figure
because it also catches "(custom sizes available)" and "made to your exact
specification" as placeholder text, not just literal "(customisable)" — same
underlying problem, wider net. **52 of 71 are missing a real dimension, 71 of 71
are missing a SKU, 46 of 71 are missing a real colour.**

| Product | Slug | SKU | Dimensions | Color | Seating | Warranty | Notes |
|---|---|---|---|---|---|---|---|
| 3 Seater  Sofa Cumbed | `3-seater-sofa-cumbed` | ❌ missing | ❌ missing | ❌ missing | 3 | 5 Years | ⚠️ meta_title may not match product |
| 3 Seater Cum Bed | `3-seater-cum-bed` | ❌ missing | ❌ missing | ❌ missing | — | — | — |
| 3 seater Motorised Recliner  | `3-seater-motorised-recliner` | ❌ missing | ❌ missing | ❌ missing | 3 | 5 Years | ⚠️ meta_title may not match product |
| 3 seater sofa Cumbed | `3-seater-sofa-cumbed-2` | ❌ missing | ❌ missing | ❌ missing | 3 | 5 Years | ⚠️ meta_title may not match product |
| 3+2 Sofa  | `3-2-sofa` | ❌ missing | ❌ missing | ❌ missing | 5 | 5 Years | ⚠️ meta_title may not match product |
| Brick Classic Sofa | `brick-classic-sofa` | ❌ missing | ❌ missing | ❌ missing | 5 | 5 Years | — |
| Brick Deluxe Sofa - 3 Seater | `brick-deluxe-sofa-3-seater` | ❌ missing | 270 × 195 × 90 cm | ❌ missing | 3 | 5 Years | — |
| Brick Premium Sofa | `brick-premium-sofa` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | — |
| Brick Signature Sofa | `brick-signature-sofa` | ❌ missing | ❌ missing | Charcoal Grey (customisable) | 3 | 5 Years | — |
| Chester Model Sofa | `chester-model-sofa` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ meta_title may not match product |
| Chester Sofa - 3 Seater | `chester-sofa-3-seater` | ❌ missing | ❌ missing | Blue (customisable) | 3 | 5 Years | ⚠️ meta_title may not match product |
| Classic Corner Sofa | `classic-corner-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | see description bug above |
| Classic Corner Sofa Set | `classic-corner-sofa-set` | ❌ missing | ❌ missing | Charcoal Grey (customisable) | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Classic Model  | `classic-model` | ❌ missing | ❌ missing | ❌ missing | 3 | 5 Years | ⚠️ meta_title may not match product |
| Corner Chaise Sofa | `corner-chaise-sofa` | ❌ missing | 215 × 95 × 88 cm | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Corner Sofa | `corner-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Corner Sofa Cum Bed | `corner-sofa-cum-bed` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Corner sofa Cumbed  | `corner-sofa-cumbed` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Corner Sofa Set | `corner-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Corner sofa with Cumbed | `corner-sofa-with-cumbed` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Double Recliner Sofa | `double-recliner-sofa` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Ducati Corner Sofa Set | `ducati-corner-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ duplicate title |
| Ducati Corner Sofa Set | `ducati-corner-sofa-set-2` | ❌ missing | ❌ missing | Brown (customisable) | 7+ | 5 Years | ⚠️ duplicate title; ⚠️ meta_title mismatch |
| Ducati Deluxe Sofa | `ducati-deluxe-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Ducati Model | `ducati-model` | ❌ missing | ❌ missing | ❌ missing | 5 | 5 Years | — |
| Elite Corner Sofa | `elite-corner-sofa` | ❌ missing | 270 × 195 × 90 cm | Charcoal Grey (customisable) | 6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Grand Corner Sectional | `grand-corner-sectional` | ❌ missing | 270 × 195 × 90 cm | Charcoal Grey (customisable) | 6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Grand L-Shape Sectional | `grand-l-shape-sectional` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Heritage L-Shape Sofa | `heritage-l-shape-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Imperial L-Shape Sofa | `imperial-l-shape-sofa` | ❌ missing | 270 × 195 × 90 cm | Charcoal Grey (customisable) | 6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| L Shape   Sofa Set | `l-shape-sofa-set` | ❌ missing | ❌ missing | Charcoal Grey (customisable) | 7+ | 5 Years | — |
| L Shape Model Executive Sofa | `l-shape-model-executive-sofa` | ❌ missing | ❌ missing | Charcoal Grey (customisable) | 7+ | 5 Years | — |
| L Shape Sofa | `l-shape-sofa-3` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5Y frame / 2Y upholstery / 1Y mechanism | ⚠️ duplicate title |
| L Shape Sofa | `l-shape-sofa-4` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ duplicate title |
| L shape sofa combed | `l-shape-sofa-combed` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| L Shape Sofa Cum Bed | `l-shape-sofa-cum-bed-2` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ duplicate title |
| L Shape Sofa Cum Bed | `l-shape-sofa-cum-bed` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ duplicate title |
| L Shape Sofa Cum Bed  | `l-shape-sofa-cum-bed-3` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | — |
| L Shape sofa cumbed | `l-shape-sofa-cumbed-2` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| L Shape Sofa Cumbed | `l-shape-sofa-cumbed` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| L-Shape Sofa | `l-shape-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ duplicate title |
| L-Shape Sofa | `l-shape-sofa-2` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ duplicate title |
| Luxury Corner Sofa | `luxury-corner-sofa` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | — |
| luxury corner Sofa Set | `luxury-corner-sofa-set-2` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ meta_title may not match product |
| Luxury Corner Sofa Set | `luxury-corner-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | ⚠️ meta_title may not match product |
| Manual Recliner Sofa - Single Seater | `manual-recliner-sofa-single-seater` | ❌ missing | 102 × 96 × 99 cm | ❌ missing | 1 | 5 Years | — |
| Mini Recliner Sofa | `mini-recliner-sofa` | ❌ missing | 180 × 90 × 85 cm | Charcoal Grey (customisable) | 2-3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Modern Corner Sofa | `modern-corner-sofa` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | — |
| Petite L-Shape Sofa | `petite-l-shape-sofa` | ❌ missing | 180 × 90 × 85 cm | Charcoal Grey (customisable) | 2-3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Premium 4 Seater Sofa | `premium-4-seater-sofa` | ❌ missing | ❌ missing | ❌ missing | 4 | 5 Years | — |
| Premium Corner  Sofa Set | `premium-corner-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 6 | 5 Years | — |
| Premium Recliner Sofa | `premium-recliner-sofa` | ❌ missing | 270 × 195 × 90 cm | Charcoal Grey (customisable) | 6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Q Model sofa set | `q-model-sofa-set-2` | ❌ missing | ❌ missing | Brown (customisable) | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Q Model Sofa Set | `q-model-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Recliner Leather Sofa Set | `recliner-leather-sofa-set` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Brown (customisable) | 6 | 5 Years | ⚠️ meta_title may not match product |
| Recliner Single Sofa Motorized | `recliner-single-sofa-motorized` | ❌ missing | ❌ missing | ❌ missing | 1 | 5 Years | ⚠️ meta_title may not match product |
| Recliners | `recliners` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |
| Royal Chesterfield Deluxe | `royal-chesterfield-deluxe` | ❌ missing | 270 × 195 × 90 cm | Charcoal Grey (customisable) | 6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Royal Classic Divan Sofa | `royal-classic-divan-sofa` | ❌ missing | 220 × 95 × 90 cm | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Royal Corner Sofa Set | `royal-corner-sofa-set` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Royal Empire Sofa | `royal-empire-sofa` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Royal Maharaja Throne Sofa | `royal-maharaja-throne-sofa` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Royal Palace Sofa | `royal-palace-sofa` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Royal Silk Velvet Sofa | `royal-silk-velvet-sofa` | ❌ missing | Approx 220 × 95 × 90 cm (custom sizes available) | Charcoal Grey (customisable) | 3 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Signature L-Shape Sofa | `signature-l-shape-sofa` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | — |
| Single Recliner | `single-recliner` | ❌ missing | ❌ missing | ❌ missing | 1 | 5 Years | ⚠️ meta_title may not match product |
| Sleek Recliner Lounger | `sleek-recliner-lounger` | ❌ missing | 240 × 95 × 88 cm | Charcoal Grey (customisable) | 3+2 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | — |
| Sofa Cum Bed - 3 Seater | `sofa-cum-bed-3-seater` | ❌ missing | ❌ missing | Charcoal Grey (customisable) | 3 | 5 Years | — |
| Two Seater Recliner | `two-seater-recliner` | ❌ missing | ❌ missing | ❌ missing | 2 | 5 Years | ⚠️ meta_title may not match product |
| Urban Corner Sofa Set | `urban-corner-sofa-set` | ❌ missing | 260 × 180 × 85 cm | Charcoal Grey (customisable) | 5-6 Seater | 5Y frame / 2Y upholstery / 1Y mechanism | ⚠️ meta_title may not match product |
| Wooden Sofa 3+3+2 | `wooden-sofa-3-3-2` | ❌ missing | ❌ missing | ❌ missing | 7+ | 5 Years | ⚠️ meta_title may not match product |

## How to act on this

Fill in real SKU/dimensions/colour through the existing admin product editor
(`/admin/products`) — no code change is needed for that part, the site already
reads whatever's in those columns and will automatically switch a product from
quote-flow to Buy Now the moment it has a real dimension on file. Nothing
here requires a deployment to start being useful; it just requires the data.
