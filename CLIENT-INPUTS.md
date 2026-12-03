# Client Inputs Needed — HOMSOFADECOR

This file tracks facts we cannot invent: conflicting business/policy data, missing
product specs, and anything needing an account-owner decision or access. Nothing
in "Pending" is live on the site until resolved here. Updated as batches proceed.

Last updated: 2026-10-08

---

## 1. Policy / Business Data Conflict Table

Per instruction: these are listed for owner resolution, not resolved by us. Until
answered, the site keeps its current (inconsistent) values — we are not silently
picking one side. Batch 5 (2026-09-22) ran the actual consistency check the
acceptance criteria asked for — reading every page that makes a claim about each
of these, not just the two locations originally cited — and updated this table
with what that turned up. Some rows got wider (more conflicting sources found);
two rows that were assumed to be pending turned out to already have one
consistent answer everywhere and are marked resolved below, in §1b.

| # | Conflict | Values found | Owner decision needed | Status |
|---|---|---|---|---|
| 1 | Warranty term | 5-year (product pages) · 2-year frame-only (checkout) | Which is the real, sellable warranty? Frame-only or whole-product? | **PENDING** |
| 2 | Sunday hours | "By appointment" (Contact page) · "10 AM–4 PM" (booking widget, schema, and the HBR Layout showroom landing page) | Is Sunday a fixed open slot or appointment-only? | **RESOLVED 2026-10-08** — owner confirmed Sunday 10 AM - 4 PM (Mon-Sat 9 AM - 7 PM). Every page, meta description, FAQ answer and the schema now say this, from one config file. |
| 3 | Entry price | ₹12,000 (homepage) · ₹13,000 (llms.txt) | What is the actual lowest advertised price today? | **PENDING** |
| 4 | FAQ price ceiling | Homepage FAQ implies ~₹56,000 as the top of range · catalogue has products priced above that | Is the FAQ range stale, or does it intentionally exclude premium/bespoke lines? | **PENDING** |
| 5 | Response time (enquiry acknowledgement) | "2-4 hours" (Contact FAQ + ThankYouDialog) · "24 hours" (FloatingEnquiry widget + Request Quote page) · "a few hours" (ThankYou page) | Three different claims, not two — what's the real, honest turnaround for a first reply? | **PENDING** |
| 5b | Quote preparation time (separate from the above — how fast a firm, priced quote is delivered, not just acknowledged) | "30 minutes" (homepage FAQ only, not corroborated anywhere else) | Is 30 minutes real, or should this match the response-time answer above? | **PENDING** |
| 6 | Manufacturing lead time | At least 10 distinct ranges across ~15 SEO landing pages: 15-21, 15-25, 18-22, 18-25, 20-28, 25-30, 25-35 working days; 4-6 weeks; 8-12 weeks (full interiors) — each landing page appears to have been written with its own number rather than one shared figure | One real set of ranges, split at minimum by in-stock/entry vs standard-custom vs complex/premium-custom (per your instruction to separate these). This is the widest-spread conflict found — not a 2-way disagreement, closer to 10-way. | **PENDING** |
| 6b | Transit/delivery time (separate from manufacturing) | ShippingPolicy.tsx: Bengaluru 3-7 days, other Karnataka 5-10, rest of India 7-14 — a real-looking, internally consistent set of numbers, but found on only that one page, not corroborated elsewhere | Confirm these are the real transit times (not manufacturing time mislabeled) | **PENDING** |
| 7 | Maps place link / geo-coordinates | Contact page's embedded map uses coordinates 13.03, 77.59 with what looks like an unfilled template place-ID (`0x0:0x0`); the Organization schema separately uses 13.0387, 77.6378. Neither is a confirmed real Google Business Profile link. | The real, verified Google Maps place link/embed code for the showroom | **RESOLVED 2026-10-08** — verified against the live Google Business Profile: place ID `ChIJwS7yt0QXrjsR69kKTP4plu8`, coordinates 13.0319261, 77.6255960, Maps link and review link now in `src/config/business.ts`. The embed uses the listing's CID rather than the place ID (the place-ID embed shows a blank world map, tested). |

**Until the remaining rows are answered**, the shared data source
(`src/config/business.ts`, created in Batch 5 as `business-info.ts` and extended
on 2026-10-08) keeps those fields as `null` rather than picking a value —
consuming pages still show their existing (still-conflicting) text unchanged.

### 1b. Resolved without owner input — already answered consistently on the site

These were assumed pending but turned out, on actually checking every page that
mentions them, to already have one answer with no contradiction found anywhere:

- **GST treatment: inclusive.** Stated plainly and consistently ("GST is included
  in all quoted prices" ×2, "inclusive of GST" on Terms) — no page says otherwise.
- **Delivery fee: free within Bengaluru, ₹500–3,000 outside** (distance-based,
  quoted before order confirmation) — matches Checkout.tsx's own pincode logic
  (560xxx = ₹0). No contradicting number found.
- **Installation: included** with delivery, stated consistently, no exceptions found.
- **Returns/cancellation policy: already complete and non-conflicting** at
  `/returns-policy` — 7-day window for defects/wrong item/transit damage only,
  custom/made-to-order items explicitly excluded, free cancellation before
  dispatch, 5–7 working day refunds. Nothing elsewhere on the site contradicts it.

These four are now marked `CONFIRMED` in `src/config/business.ts` and no longer
block anything.

---

## 2. Core Business Facts Needed (for consistent use across pages/schema/llms.txt)

**Resolved 2026-10-08.** Batch 5's check reported the address as "already
consistent everywhere" — that was wrong: it only compared the pages against each
other, and they all shared the same gaps (door number given as 26/2, the road
missing). The Google Business Profile lists **25/2, 10th Main Rd, 3rd Block, HBR
Layout, Bengaluru, Karnataka 560043**, and that is now the single address on
every page, in the schema and on the invoice. Phones (+91 9741194217 first,
+91 8217671742 second — owner's choice), hours (Mon-Sat 9 AM - 7 PM, Sunday
10 AM - 4 PM), Maps link, coordinates and review link all live in
`src/config/business.ts` and everything imports from it.

Resolved, no longer open: full address, primary/secondary phone, email, social
profile URLs, all showroom hours, Maps/review links, delivery fees, GST
treatment, installation inclusion.

Nothing in this section is still waiting on the owner for the website itself —
but three things on the **Google listing** need the owner's attention, see §9.

## 3. Product Catalogue Data (71 products audited — full detail in [PRODUCT-DATA-CHECKLIST.md](PRODUCT-DATA-CHECKLIST.md))

52 of 71 products have no real dimensions on file (placeholder text like
`(customisable)`, `custom sizes available`, or `made to your exact specification` —
wider than the audit's cited 38, see the checklist for why). All 71 have empty SKU
values. 46 of 71 have no real colour on file. The site already handles this
honestly as of Batch 4 (quote-flow instead of Buy Now for anything without a real
dimension) — filling in the data below simply moves products into direct Buy Now,
it isn't required for correctness.

Per product, need (or explicit confirmation "not applicable / made-to-order only"):
- [ ] Unique model/variant identifier and internal SKU
- [ ] Base width × depth × height (with units) for the standard/entry configuration
- [ ] Seating capacity, chaise orientation (if applicable)
- [ ] Material / frame / foam specification
- [ ] Available colour choices
- [ ] Real product photos (not placeholders)
- [ ] Price basis: fixed price vs "starting from" vs market estimate
- [ ] Stock status: ready-to-ship vs made-to-order, and lead time
- [ ] Warranty terms for that specific product (see conflict #1)

We will not infer dimensions from photos or generate GTINs. Where data is genuinely
missing, the product page will say so honestly and route to a quote flow instead of
guessing — see the product data-quality checklist once drafted.

## 4. Case Studies (content batch — full detail in [BLOG-CONTENT-AUDIT.md](BLOG-CONTENT-AUDIT.md) §7)

- [ ] 3 real projects the owner is willing to feature: photos, dimensions, materials
      chosen, delivery area, timeline, and an owner/customer-approved outcome summary

Nothing exists in the codebase/database to draw a draft from — checked in Batch 7,
confirmed genuinely blocked on this input, not attempted.

## 5. Content Accountability (checked in Batch 7 — see [BLOG-CONTENT-AUDIT.md](BLOG-CONTENT-AUDIT.md) §6)

- [x] Author byline — **checked, not blocking.** All 196 posts consistently credit
      "Shoaib Khan" with the same real bio ("founder of HOMSOFADECOR..."). The
      *attribution* isn't invented — he's the real, already-established founder.
- [ ] What's still open: whether the specific first-person claims, statistics,
      material claims, and price ranges attributed to him in those 196 articles
      (e.g. "I always tell customers...", specific cost figures) are ones he'd
      actually stand behind — only he can confirm that, we can't verify it from here.

## 6. Reviews / Testimonials

- [ ] Real, sourced customer reviews (with links back to the source) to replace any
      current placeholder/testimonial copy or customer-facing explanations of SEO
      schema/Google stars. Nothing invented goes up in the meantime — an honest
      "reviews coming soon" or removal is preferred over a fake one.

## 7. Technical / Hosting (not a code change — owner or hosting-panel action)

- [ ] **www subdomain DNS — CONFIRMED BROKEN, independently verified 2026-09-22.**
      `nslookup www.homsofadecor.com` returns NXDOMAIN (no DNS record exists at all —
      not a TLS or audit-environment issue, the subdomain has never been configured).
      The apex `homsofadecor.com` resolves fine. Needs a DNS record added at whatever
      provider manages the domain, then a www→apex redirect configured through that
      hosting platform's custom-domain settings — this can't be done from application
      code since no request reaches the app until DNS resolves.
- [ ] Google Search Console / Business Profile / Merchant Center access, if we need to
      pull live indexing/ranking data for verification rather than estimate it
- [ ] **GTM container access (GTM-TMFD5D9Q)** — needed to confirm whether it already
      contains a GA4 configuration tag for `G-XXWK1ER0BL`. If it does, the direct
      `gtag('config', ...)` snippet hardcoded in `src/routes/__root.tsx` is firing GA4
      twice on every pageview and can be removed for a further performance win. We did
      not touch this without confirmation — see CHANGELOG-CLIENT.md Batch 3.
- [ ] **Razorpay webhook secret** — a new server-to-server payment confirmation
      endpoint (`/api/public/razorpay-webhook`) was built in Batch 8 so a dropped
      browser connection right after a successful charge can't strand a paid
      order as "unpaid" forever (see CHANGELOG-CLIENT.md Batch 8). It's inert
      until: (1) whoever has Razorpay dashboard access registers that URL as a
      webhook for the `payment.captured` event, which generates a webhook
      secret, and (2) that secret is set as `RAZORPAY_WEBHOOK_SECRET` in Lovable.
      Fails closed with no secret configured — safe to leave for later, existing
      checkout keeps working either way. Also depends on the still-unresolved
      live-vs-test Razorpay key question from earlier this engagement.
- [x] **Superseded 2026-10-02 — Formspree removed entirely, replaced with a
      direct Resend integration, now live in production.** (Originally this
      item said to fix the recipient email in Formspree's dashboard; that's
      no longer the plan — see the next item.) Every lead/order notification
      (Contact, LeadForm, FloatingEnquiry, newsletter signup, admin order
      updates) now goes through our own server, which sends via the Resend
      API straight to `homsofadecor@gmail.com` (`src/lib/adminNotify.server.ts`).
      No Formspree dependency, no account to log into there anymore.
- [x] **`RESEND_API_KEY` configured and confirmed working in production,
      2026-10-02.** Resolved after two issues, both found by testing live:
      (1) the first Resend account was signed up with a different email
      than `homsofadecor@gmail.com`, so Resend's shared `onboarding@resend.dev`
      sender rejected every send with a 403 (`"You can only send testing
      emails to your own email address"` — this is a hard Resend
      restriction, not a bug; domain verification is the only way around
      it for any *other* recipient, correcting what this file said
      earlier). Fixed by creating a new Resend account signed up directly
      as `homsofadecor@gmail.com` — no domain verification needed, since
      the restriction only blocks recipients other than the account's own
      address. (2) After updating the key, Resend's logs briefly showed
      nothing at all (not even a 403) because the already-running server
      hadn't picked up the new environment variable yet — a fresh deploy
      resolved it. Confirmed via a real Contact form submission on the
      live site. Not blocking anything further.
      **Optional upgrade available any time:** verify your own domain in
      Resend (a few DNS records, same kind of change as the www DNS fix) so
      notifications come from an address like `leads@homsofadecor.com`
      instead of the shared `onboarding@resend.dev` sender — better inbox
      placement, and avoids depending on the signup-email restriction
      above long-term. Not required — the current setup works.
- [ ] **How to apply the 28 blog content fixes from [BLOG-CONTENT-AUDIT.md](BLOG-CONTENT-AUDIT.md)**
      (10 duplicate-H1 removals + 18 title rewrites) — this session has no database
      write access to `blog_posts` (same limitation as the products table). These are
      precise, ready-to-apply, low-risk edits; they just need either the admin blog
      editor (`/admin/blog/edit/:id`) used by someone with access, or your explicit
      go-ahead for us to attempt a database migration instead. Not attempted without
      that confirmation, given it's live published content.

## 8. Technical decision — RESOLVED 2026-09-22

- `/category/fabric-sofas` has no verified equivalent category (confirmed against the
  live `categories` table — no such category exists or ever has). The product
  catalogue already supports a real `?material=` filter, and 32 of 71 active products
  are fabric, so every fabric-sofas link now points to `/products?material=fabric` —
  a genuinely populated, working filtered view, not an empty page or an unrelated
  redirect. See [CHANGELOG-CLIENT.md](CHANGELOG-CLIENT.md) Batch 1.

## 9. Google Business Profile - items only the owner can fix (found 2026-10-08)

Read from the public listing while aligning the website to it. None of these block
the website; each makes the listing disagree with the site (or mislead customers).

- [ ] **Opening hours say "Open 24 hours".** The listing shows the showroom open 24
      hours (confirmed for Thursday in the public view; the full week was not visible
      signed out). The website says Mon-Sat 9 AM - 7 PM, Sunday 10 AM - 4 PM. Customers
      who trust the listing will turn up at night. Update the hours in the Business
      Profile so Google and the site match.
- [ ] **Website field points to `homsofadecor.grexa.site`**, not homsofadecor.com.
      Change it so the listing sends visitors, and link credit, to the real site.
- [ ] **Only one phone number is listed: 082176 71742** (the site's second number).
      The site leads with +91 9741194217, which is also the WhatsApp number. If
      9741194217 should be the number customers see first on Google, add it as the
      primary and keep 82176 71742 as the additional number.
### Also open from the 2026-10-08 consistency pass

- [ ] **Social-share image (`public/og-image.jpg`) still shows an em dash** in its
      tagline ("Upholstery — HBR Layout"). It is a picture, so it can't be fixed by
      code. The generator script is corrected; regenerating it on this machine
      changed the title typeface, which is a design change, so it was left alone.
      Regenerate on a machine with the original fonts, or approve the font change.
- [ ] **Database text still contains em/en dashes** (all 71 product descriptions, 8
      category descriptions, ~21 blog posts). The site now converts them to plain
      hyphens when displaying and in meta tags/schema, which also covers posts the
      blog automation publishes later. A one-off clean-up of the stored text is
      optional and needs database write access we don't have - say if you want the
      SQL for it.
