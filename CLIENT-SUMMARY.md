# HOMSOFADECOR Website — Audit Remediation Summary

**Prepared:** 2026-09-22 · **Branch:** `audit-remediation` (not yet deployed to production)

## What this covers

A full audit of homsofadecor.com turned up problems across navigation, page
speed, product data, business information, accessibility, blog content, and
technical SEO. This branch fixes what could be fixed from code, and clearly
lists what still needs your input — nothing was guessed or invented along
the way.

## What's better once this deploys

- **Reliable navigation.** 6 confirmed dead links (including one from your
  post-enquiry "Thank you" popup, hit by real visitors) now redirect
  correctly. A new audit log means the next broken link gets caught by us,
  not reported by a customer.
- **Clearer buying information.** Products without a confirmed size now
  honestly say so and route to a quote request instead of promising a fixed
  price for an unconfirmed build. No SKU, dimension, or spec is ever shown as
  a placeholder like "(customisable)" — it's either real or it's not shown.
- **Faster on mobile.** The homepage was scoring 39-43/100 on mobile
  PageSpeed. Root causes fixed: the fonts were loading in the slowest
  possible way, and 8 pages' worth of code was shipping to every visitor
  regardless of which page they were on. Real re-measurement happens once
  this is live (see below).
- **Safer checkout.** Payments were only ever confirmed through the
  customer's browser — if their connection dropped at the wrong moment right
  after a successful charge, the order could stay stuck "unpaid" even though
  Razorpay had taken the money. Added a server-to-server confirmation path
  (a Razorpay webhook) as a backup, so a dropped connection can't strand a
  paid order. Needs one thing from you to switch on — see below.
- **Stronger local identity.** Business facts (address, phone, hours, social
  profiles) are now centralized in one place instead of copy-pasted across
  30+ files — no more risk of them silently drifting apart. Where the
  *audit* found conflicting numbers (warranty terms, pricing, response
  times), those are listed for your decision, not picked for you.
- **More useful search content.** Found the exact article the audit flagged
  with garbled keyword text ("a contemporary sofa bangalore"), confirmed 17
  more with the same issue, and drafted natural rewrites for all of them.
  Found 10 articles with a literal duplicate heading. None of the 196 posts'
  actual content was rewritten without your say-so — but every fix is
  drafted and ready.

## What still needs you

Full detail is in [CLIENT-INPUTS.md](CLIENT-INPUTS.md); the headline items:

1. **7 conflicting business facts** — warranty terms, Sunday hours, entry
   price, response time, and production timelines are stated differently in
   different places on the current site. We won't pick a winner; you tell us
   the real number and it updates everywhere at once.
2. **Product specs for 71 products** — all missing a SKU, most missing real
   dimensions/colour. The site already handles this honestly in the
   meantime (quote flow instead of guessing), but filling this in converts
   more of the catalogue to instant "Buy Now."
3. **28 blog content edits** (drafted, ready to apply) and **3 case
   studies** (need real project photos and details from you — nothing to
   draft from otherwise).
4. **www subdomain** — confirmed broken (no DNS record exists), needs a
   change at your domain provider, not in the code.
5. **Razorpay live-vs-test key** — flagged earlier this engagement and still
   open. The new webhook needs a secret from your Razorpay dashboard once
   that's resolved.

## What we did not do

- Never claimed or implied a guaranteed Google ranking or AI-citation boost.
- Never invented a testimonial, review, price, dimension, or founder quote.
- Never bulk-deleted content or products.
- Never deployed to production — everything above is on a branch, waiting
  for your review.

## Next steps

1. Review this branch (or ask us to open a PR for line-by-line review).
2. Answer the items in CLIENT-INPUTS.md that block you the most — the
   pricing/warranty conflicts and the product SKU/dimensions are the highest
   -leverage ones.
3. When ready, deployment is a separate, deliberate step — see
   [DEPLOYMENT-CHECKLIST.md](DEPLOYMENT-CHECKLIST.md) for what that looks
   like and how to roll back if something looks wrong after.
