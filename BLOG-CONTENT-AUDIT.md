# Blog Content Audit — HOMSOFADECOR

Audited all 196 published blog posts directly against the live database on
2026-09-22, before any new content gets created. This file is the inventory
and consolidation map the instruction asked for. **Important limitation up
front:** this session has no Search Console access, so "keep/improve/merge"
below is based on content-overlap analysis only, not real traffic or
backlinks — re-check against GSC data before actually consolidating anything,
per the instruction's own acceptance bar.

**Also important: this session cannot write to the blog_posts table** (no
database service-role access here — the same limitation noted throughout this
engagement for admin-only tables). Everything below is a precise, ready-to-apply
finding, not yet applied. Fixing the specific items in §1 and §2 needs the
admin blog editor (`/admin/blog/edit/:id`) or a deliberate, separately-approved
database migration — flagged in CLIENT-INPUTS.md rather than guessed at.

---

## 1. Duplicate body H1 — exactly the 10 articles the audit cited

The page template (`BlogPost.tsx`) already renders `<h1>{post.title}</h1>`
above the article body. These 10 posts *also* have the same title wrapped in
`<h1>` as the first line of their stored `content` — a literal duplicate
H1 on the rendered page. In every case the body H1 text is character-for-character
identical to the post's own title, so the fix is simply deleting that one
leading `<h1>…</h1>` line from each post's content — no information is lost.

| Slug | Duplicated text |
|---|---|
| `recliner-sofa-price-bengaluru-20260701` | What Is a Recliner Sofa Price in Bengaluru? |
| `sofa-price-bangalore-what-you-should-know-20260701` | What Should You Know About Sofa Price in Bangalore? |
| `best-sofa-fabric-bengaluru-homes-20260629` | What is the best sofa fabric for Bengaluru homes? |
| `best-fabric-for-sofa-bengaluru-20260629` | What is the best fabric for a sofa in Bengaluru? |
| `best-sofa-fabric-for-bengaluru-homes-20260628` | Which sofa fabric is best for Bengaluru homes? |
| `best-sofa-fabric-for-pets-and-kids-bengaluru-20260627` | What is the best sofa fabric for pets and kids in Bengaluru? |
| `best-sofa-material-indian-homes-20260625` | What is the best sofa material for Indian homes? |
| `how-much-should-a-good-sofa-cost-bengaluru-2026-20260623` | How much should a good sofa cost in Bengaluru in 2026? |
| `how-to-choose-sofa-fabric-bengaluru-climate-20260619` | How to choose sofa fabric that lasts in Bengaluru climate? |
| `best-sofa-fabric-bengaluru-20260617` | What Is the Best Sofa Fabric for Bengaluru Homes? |

## 2. Unnatural keyword insertion — titles

Confirmed 18 post titles follow the exact bad pattern the instruction cited
("a contemporary sofa bangalore") — a product noun immediately followed by
the bare city name, no preposition. Also confirmed the instruction's cited
phrase exists **verbatim in body text**, not just as a title pattern: post
`contemporary-sofa-bangalore-20260922` opens its "Quick Answer" section with
*"A contemporary sofa bangalore feels light, low, and easy to live with."* —
word for word what the instruction quoted. A full body-text sweep for this
same pattern needs manual/editorial review — an automated regex over all 196
posts' body prose produced too many false positives (fine phrases like "a
small Bengaluru apartment" get flagged by any heuristic loose enough to also
catch the real problem) to trust as a bulk finding; reporting a noisy list
would be worse than not reporting one.

Proposed natural rewrites (titles only — not applied, needs the admin editor):

| Slug | Current title | Proposed natural title |
|---|---|---|
| `contemporary-sofa-bangalore-20260922` | Contemporary Sofa Bangalore | Contemporary Sofas for Bengaluru Homes: Style, Comfort and Fit |
| `modern-sofa-bangalore-20260921` | Modern Sofa Bangalore | Modern Sofas for Bengaluru Homes: Styles, Sizes and Materials |
| `2-seater-sofa-bangalore-20260919` | 2 Seater Sofa Bangalore | 2-Seater Sofas in Bengaluru: Sizes, Prices and Best Uses |
| `3-seater-sofa-bangalore-20260918` | 3 Seater Sofa Bangalore | 3-Seater Sofas in Bengaluru: Sizes, Prices and Best Uses |
| `recliner-sofa-bangalore-20260918` | Recliner Sofa Bangalore | Recliner Sofas in Bengaluru: Types, Prices and Buying Tips |
| `sectional-sofa-bangalore-20260917` | Sectional Sofa Bangalore | Sectional Sofas in Bengaluru: Layouts, Sizes and Materials |
| `corner-sofa-bangalore-20260917` | Corner Sofa Bangalore | Corner Sofas in Bengaluru: Layouts, Sizes and Materials |
| `l-shape-sofa-bangalore-20260916` | L Shape Sofa Bangalore | L-Shape Sofas in Bengaluru: Sizes, Layouts and Prices |
| `leatherette-sofa-bangalore-20260915` | Leatherette Sofa Bangalore | Leatherette Sofas in Bengaluru: Pros, Cons and Care |
| `leather-sofa-bangalore-20260915` | Leather Sofa Bangalore | Leather Sofas in Bengaluru: Types, Prices and Care |
| `fabric-sofa-bangalore-20260914` | Fabric Sofa Bangalore | Fabric Sofas in Bengaluru: Materials, Prices and Care |
| `designer-sofa-bangalore-20260914` | Designer Sofa Bangalore | Designer Sofas in Bengaluru: Styles and What They Cost |
| `luxury-sofa-bangalore-20260913` | Luxury Sofa Bangalore | Luxury Sofas in Bengaluru: Materials, Craftsmanship and Price |
| `custom-made-sofa-bangalore-20260911` | Custom Made Sofa Bangalore | Custom-Made Sofas in Bengaluru: How the Process Works |
| `customized-sofa-bangalore-20260911` | Customized Sofa Bangalore | Customised Sofas in Bengaluru: Options and Pricing |
| `new-sofa-bangalore-20260909` | New Sofa Bangalore | Buying a New Sofa in Bengaluru: A Practical Guide |
| `handmade-sofa-bangalore-20260802` | Handmade Sofa Bangalore | Handmade Sofas in Bengaluru: Craftsmanship and Pricing |
| `custom-made-sofa-bangalore-20260801` | Custom Made Sofa Bangalore | *(see §3 — near-duplicate of the 0911 post above, resolve as one consolidation decision, not two separate rewrites)* |

## 3. Consolidation candidates (content-overlap only — not GSC-verified)

### Locality clusters — the "bulk locality-name pages" pattern
- **17 posts**, one per Bengaluru-area name, all titled "Custom Sofa in
  [Area]" (Hennur, Kanakapura Road, Malleshwaram, BTM Layout, Bellandur,
  Jayanagar, HSR Layout, Hebbal, Yelahanka, Marathahalli, Sarjapur Road,
  Banashankari, Rajajinagar, Electronic City, Koramangala, Indiranagar,
  Whitefield). Same structure and intent throughout — this is the exact
  pattern the acceptance criteria says not to add more of.
- **3 posts**: "Sofa Repair in [Indiranagar / HSR Layout / Whitefield]" —
  same pattern, smaller cluster.
- **Proposed action (pending GSC data, not applied):** keep the pages that
  are individually ranking/getting traffic if any are; for the rest, the
  instruction's own guidance applies — consolidate into fewer, genuinely
  useful pages (e.g., one "Custom Sofas Across Bengaluru" guide with a
  real area-coverage list, already partially covered by the existing
  `/sofa-delivery-bangalore-areas` page) rather than deleting outright.
  **Not executed** — needs traffic data first, per instruction.

### Non-locality topic duplicates
| Cluster | Count | Slugs |
|---|---|---|
| "What is the best sofa material for Indian homes?" | 4 | `best-sofa-material-indian-homes-20260701/0630/0625/0621` |
| "What is the best sofa fabric for [Bengaluru] homes?" | 3 | `best-sofa-fabric-bengaluru-homes-20260629`, `best-sofa-fabric-bengaluru-20260617`, `best-sofa-fabric-for-bengaluru-homes-20260616` |
| "What is the best fabric for a sofa in Bengaluru?" | 4 | `best-fabric-for-sofa-bengaluru-20260629/0628/0619`, `best-sofa-fabric-bengaluru-20260618` |
| "Sofa set price in Bangalore" | 3 | `sofa-set-price-in-bangalore-20260912/0817/0707` |
| "Custom Made Sofa Bangalore" (exact near-duplicate pair) | 2 | `custom-made-sofa-bangalore-20260911`, `custom-made-sofa-bangalore-20260801` |

These read as the same question answered repeatedly on different dates —
consistent with an automated posting cadence rather than a deliberate content
plan. **Proposed action:** keep the best-performing one per cluster once GSC
data is available, 301 the rest to it, retain any genuinely unique material
(a distinct example, a table, a stat) by merging it into the keeper first.
**Not executed.**

## 4. Full inventory

196 posts, 1 category value used meaningfully ("Sofa Buying Guide" on 189 of
196 — not useful for intent classification on its own). Word counts:
average ~550 words, only 1 post under 300 words (not a thin-content problem
at scale). Full per-post detail (slug, word count, H1-duplicate flag,
cluster membership) is reproducible directly from the live `blog_posts` table
by the same method used to produce §1-§3 above; not re-pasted here as a
196-row table since §1-§3 already lists every post that needs a decision —
the remaining ~156 posts triggered no duplicate/overlap/H1 signal and are
recommended **keep as-is**.

## 5. Guide → product/service linking — fixed in code, not a data problem

Every one of the 196 posts showed the *identical* 4 "Shop related to this
article" links (L-shape category, L-shape guide, recliner category, price
guide) regardless of the post's actual topic — a leather-sofa-care article
linked to L-shape sofas. Root cause was in the page template, not the
content, so this one **is** fixed: `BlogPost.tsx` now matches each post's own
`tags` (the only topic-specific field on the table) against real category/
guide URLs via a new `src/lib/blog-related-links.ts`, falling back to the old
default set only when a post has no matching tag. Deployable independently of
everything else in this file.

## 6. Facts needing owner verification (added to CLIENT-INPUTS.md)

Spot-checked several posts and found first-person claims ("I always tell
[customers]...", "Most people ask me..."), material/statistic claims, and
price ranges throughout the 196 posts, all under the Shoaib Khan byline
(consistently applied — same name, same bio, on all 196 posts, so the
*attribution* itself isn't fabricated). What's unverified is whether the
specific claims, numbers and anecdotes attributed to him are ones he'd
actually stand behind. This can only be verified by the owner reading his own
attributed content — not something we can check from here. See
CLIENT-INPUTS.md §9.

## 7. Case studies — blocked on real client data

Per instruction: 3 owner-reviewable case studies need real project photos,
dimensions, chosen materials, delivery area, timeline, and a customer-approved
outcome. None of that exists anywhere in this codebase or database to draw
from — nothing was drafted, to avoid inventing project details. See
CLIENT-INPUTS.md §9.

## 8. Page-type intent check

Spot-checked the instruction's "shop=purchase, guides=decision-support,
services=scope/process/quote" structure against existing page types:
- Category pages (`/category/:slug`) — product grid + Buy Now/quote CTAs,
  purchase intent. Correct, no change needed.
- Service pages (`/services/:slug`) — process steps, FAQs, WhatsApp/quote
  CTAs. Correct, no change needed.
- Blog posts — decision-support (buying guides, comparisons, care advice).
  Correct in intent; the duplicate-H1 and generic-related-links issues above
  were execution bugs, not an intent problem.

No structural mismatch found here — the audit's concern in this area was
about content overlap/quality (§1-§3), not page-type confusion.
