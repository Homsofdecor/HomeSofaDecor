# Deployment & Rollback Checklist — `audit-remediation` branch

## Before deploying

- [ ] Review [CLIENT-SUMMARY.md](CLIENT-SUMMARY.md) and [CHANGELOG-CLIENT.md](CHANGELOG-CLIENT.md)
- [ ] Decide on the WhatsApp-vs-form floating-button consolidation (Batch 6) — reversible, but confirm before it ships
- [ ] Nothing in [CLIENT-INPUTS.md](CLIENT-INPUTS.md) blocks deployment — every pending item is either a *further* improvement (fill in product data, resolve policy conflicts) or owner-side (DNS, GTM access), not a prerequisite for this branch to go live safely

## Staging test matrix — code-review status

This session had no staging environment or real payment credentials to run
live transactions against (explicitly out of scope — "do not place a live
order"), so the items below are verified by reading the actual code path,
not by executing it. Flagged clearly where that's a meaningfully weaker
check than running it.

| Check | Status | Evidence |
|---|---|---|
| Required field validation | ✅ Confirmed | LeadForm, FloatingEnquiry, Checkout all validate client-side before submit; server functions independently validate via Zod schemas |
| Invalid input handling | ✅ Confirmed | Phone regex `^[6-9]\d{9}$`, email regex, all forms show field-level errors |
| Duplicate submission prevention | ✅ Confirmed | Every submit button disables while `loading` is true, across all forms touched this engagement |
| Values preserved on recoverable error | ✅ Confirmed | Form state isn't cleared on a failed submit — only on confirmed success |
| Guest checkout | ✅ Confirmed | `Checkout.tsx` only uses `user` to optionally prefill fields (`if (!user) return`) — no login requirement found in the checkout path |
| Stock changes on purchase | ✅ Confirmed | `decrement_product_stock` RPC runs inside the same idempotent paid-order path, after payment is confirmed (not at order placement, so abandoned carts don't wrongly reserve stock) |
| Failed payment | ✅ Confirmed | `rzp.on('payment.failed', ...)` shows an error toast with Razorpay's own description; order stays unpaid, nothing is falsely confirmed |
| Successful payment | ✅ Confirmed | Server-side HMAC signature verification before ever marking an order paid — never trusts the browser callback's claim alone |
| **Duplicate webhook delivery** | ✅ Built, ⚠️ not live-tested | New `markOrderPaidIfNeeded()` checks `payment_status` first — a second delivery for an already-paid order is a safe no-op, not a second stock decrement or notification. Verified the HMAC signature algorithm matches Razorpay's documented scheme (byte-identical to Node's reference implementation). **Not tested against a real Razorpay webhook delivery** — needs the webhook registered in their dashboard first (see CLIENT-INPUTS.md) |
| Network/server failure during submit | ✅ Confirmed | All form submits wrapped in try/catch or `Promise.allSettled`, show a retry-friendly error toast rather than a silent failure |
| Spam controls | ⚠️ Not evaluated this batch | Existing `enquiries`/`product_reviews` tables have `is_approved`-gated visibility, but no rate-limiting or CAPTCHA was reviewed — out of scope for this pass, flagging for a future one if spam becomes a real problem |

## Analytics — inspected before adding anything (per instruction)

Found more than expected already built: `src/lib/analytics.ts` is a mature
GA4 + Meta Pixel event layer (`viewItem`, `beginCheckout`, `purchase`,
`lead`, etc.) — but only `purchase` was actually wired up anywhere. Wired up
the rest of the list this instruction named:

- `track.viewItem()` — now fires on every product page view
- `track.beginCheckout()` — now fires once per checkout visit with real items
- `track.purchase()` — already working, untouched
- `track.lead()` — now fires from **both** lead-capture paths (the
  `/thank-you` page redirect and the floating enquiry panel's dialog), where
  previously only the redirect path counted as a conversion at all

No customer name, email, phone, or message text is sent in any of these —
only product IDs/names/prices and order totals, matching the instruction.

**Not done:** a dedicated WhatsApp/call-click event. The `data-cta="whatsapp"`
attributes already scattered across the site look like they were placed for
exactly this (a comment on the now-removed `WhatsAppFloat.tsx` said as
much) — the missing piece is a GTM trigger reading that attribute, which
needs GTM dashboard access this session doesn't have. Per the instruction,
these should count as **clicks, not confirmed leads** even once wired up.

**Still unresolved:** whether the direct GA4 snippet in `__root.tsx`
duplicates a tag already inside GTM-TMFD5D9Q (flagged in Batch 3, still
needs GTM access to answer either way).

## Deployment steps

1. Push `audit-remediation` to GitHub (or open a PR from it) — this repo
   deploys via Lovable's auto-deploy on push to `main`, so merging is the
   actual "go live" moment, not the push itself.
2. `git fetch origin main` and rebase first — Lovable's own auto-commits
   land on `main` frequently during this engagement; check for anything new
   before merging.
3. After merge, confirm Lovable's build succeeds (deploys have taken
   anywhere from minutes to about a day in this engagement).
4. Re-run the 3-pass mobile Lighthouse test from Batch 3 against the *live*
   site and compare to the recorded baseline (median score 39, LCP 8.9s, TBT
   620ms, CLS 0.158) — this is the first real, comparable measurement,
   since local environments couldn't produce trustworthy numbers.
5. Spot-check: `/shop`, `/royal-sofa`, `/custom-sofas`, `/upholstery` all
   redirect correctly; `/about` still loads; a product with placeholder
   dimensions shows "Get a Custom Quote" not "Buy Now"; the floating contact
   button doesn't overlap the mobile sticky bar on a product page.
6. If real payment testing is wanted: use Razorpay **test mode** credentials
   only, confirm the returned `key_id` starts with `rzp_test_` before
   entering any card details — see the unresolved live-key flag in
   CLIENT-INPUTS.md first.

## Rollback plan

Every batch this engagement is its own commit on `audit-remediation`
(`853dd99` through the latest), so a partial rollback is possible, not just
all-or-nothing:

- **Full rollback:** revert the merge commit on `main` (`git revert -m 1
  <merge-sha>`) and push — Lovable redeploys the previous state automatically.
- **Partial rollback:** `git revert <specific-batch-commit-sha>` for just
  the batch that's causing a problem, since each batch touched a distinct,
  named set of files (see CHANGELOG-CLIENT.md's per-batch file lists).
- **Database changes:** none of this branch's changes require a schema
  migration — everything reads existing tables/columns. The one *new*
  server-side capability (the Razorpay webhook) is inert until its secret is
  configured, so rolling back the code is sufficient; no data cleanup needed.
- **If the webhook misbehaves post-launch:** it fails closed — no
  `RAZORPAY_WEBHOOK_SECRET` configured means every delivery gets rejected
  with a logged error, never a false "paid." Safe to leave unconfigured
  indefinitely; the browser-verification path keeps working exactly as it
  does today either way.

## 28-day measurement plan

| Day | What to check | Why |
|---|---|---|
| 1-3 | Lighthouse mobile score vs. the recorded baseline; Search Console coverage for the 6 redirected URLs | Confirm the performance and redirect fixes actually landed as measured locally |
| 7 | Search Console "Indexed though blocked by robots.txt" / "Soft 404" / "Excluded by noindex" counts | These were fixed weeks before this branch (Batch 1-era work already live) — first real chance to confirm Google re-crawled and cleared them |
| 14 | Admin audit log (`/admin/audit-log`) for any new `client_404`/`client_runtime_error` entries | Confirms the new error-logging (built earlier this engagement) is catching real issues, and whether anything from this branch introduced a new one |
| 14 | GA4/Meta: `view_item`, `begin_checkout`, `lead` event counts appearing at all | Confirms the newly-wired analytics events are actually reaching GA4/Meta, not just firing into a void |
| 21-28 | Organic traffic trend on pages touched this engagement (homepage, product pages, the 18 rewritten-if-applied blog titles) | Directional signal only — 28 days is short for meaningful SEO movement, and this should **never** be read as a ranking guarantee |

**Label clearly where data doesn't exist:** this plan assumes Search
Console/GA4/Business Profile access becomes available at some point during
the 28 days. Where it doesn't, say "not measured — no account access" rather
than estimating or omitting the row silently.
