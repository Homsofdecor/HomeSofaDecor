
# Email delivery, customer confirmations & admin audit dashboard

Today notifications go only to the admin via Formspree. Customers never receive confirmations, the abandoned-cart reminder only `console.log`s, and there is no way to see what actually got sent. This plan wires real customer-facing email, fixes the reminder, and adds a monitoring dashboard — all through Lovable's built-in email system so we're not stuck with Formspree's silent 50/mo cap.

---

## Prerequisite (you): set up the sender domain

Sending real customer email requires a domain you own. `homsofadecor.com` is already configured as the site's custom domain — we'll delegate a subdomain like `notify.homsofadecor.com` for email so DNS for the main site is unaffected.

<presentation-actions>
<presentation-open-email-setup>Set up email domain</presentation-open-email-setup>
</presentation-actions>

Once the setup dialog is complete, I'll continue the rest of the plan automatically. DNS verification can finish in the background — scaffolding and code changes don't wait for it.

---

## What I'll build after the domain is set

### 1. Email infrastructure
Provision the shared queue, send log, suppression list, unsubscribe tokens, and background worker. Everything that goes out is queued with retries and recorded in `email_send_log` (the source of truth for the dashboard).

### 2. Customer-facing confirmation emails
Six templates, sent to the customer at the moment their action succeeds:

| Template | Trigger | Sent to |
|---|---|---|
| `quote-received` | Contact/Quote/Enquiry form submit | Customer |
| `enquiry-received` | Floating enquiry widget submit | Customer |
| `order-placed` | `place-order` edge function success | Customer |
| `payment-confirmed` | `razorpay` verify success | Customer |
| `abandoned-cart-reminder` | Cron, 6h after cart saved | Customer |
| `admin-new-lead` / `admin-new-order` | Same triggers as above | Admin (`homsofadecor@gmail.com` — confirm this still matches whatever is set in the Formspree dashboard for form `xbdeblvg` at build time) |

Templates match HomSofaDecor branding (deep sage green, warm amber, Outfit/Plus Jakarta Sans) with the circular logo, order/quote details, and a WhatsApp CTA. Formspree stays as a redundant admin channel so nothing regresses if the queue is misconfigured on day one.

### 3. Fix abandoned-cart reminders
Replace the `console.log` stub in `send-abandoned-cart-reminder` with a real enqueue call using the `abandoned-cart-reminder` template. Wire it to run on a schedule (pg_cron every 30 min) so carts older than 6h and not yet reminded/recovered get one email, then get marked `reminder_sent_at` to prevent duplicates.

### 4. Admin email audit dashboard (`/admin/emails`)
Admin-only route (guarded by `is_admin()`), linked from the admin sidebar. Reads `email_send_log` with deduplication by `message_id` (latest status per email). Contains all six required features:

- **Time range filter** — Last 24h / 7d / 30d presets + custom range (default 7d)
- **Email type filter** — multi-select by template name (`order-placed`, `quote-received`, etc.)
- **Status filter** — All / Sent / Failed / Suppressed with color-coded badges
- **Summary stat cards** — total unique emails, sent, failed, suppressed for the active filter
- **Log table** — Template, Recipient, Status badge, Timestamp, Error (for failed rows); sorted newest-first, paginated 50/page
- **Row detail drawer** — full metadata + full error message

### 5. Cleanup / safety
- Consistent `idempotencyKey` per event so retries don't duplicate
- Suppression list respected before every send (bounces/complaints/unsubscribes)
- Formspree failures no longer swallowed — surfaced as a `failed` row in the dashboard so you can see when it breaks
- Remove the test rows I left from the earlier audit

---

## Technical notes (for reference — safe to skip)

- `email_domain--setup_email_infra` creates: pgmq queues `auth_emails` and `transactional_emails`, tables `email_send_log` / `suppressed_emails` / `email_unsubscribe_tokens` / `email_send_state`, RPC wrappers, edge function `process-email-queue`, and the on-demand pg_cron job.
- `email_domain--scaffold_transactional_email` creates `send-transactional-email`, `handle-email-unsubscribe`, `handle-email-suppression`, plus a template registry under `supabase/functions/_shared/transactional-email-templates/`.
- Templates are React Email `.tsx` files; each exports a `template` satisfying `TemplateEntry` (component + subject + previewData). No inline styles bypassing the design tokens; `Body` background stays `#ffffff` per platform rule.
- Triggers call `supabase.functions.invoke('send-transactional-email', { body: { templateName, recipientEmail, idempotencyKey, templateData } })`. One recipient per call — no bulk loops.
- Abandoned-cart cron: `select cron.schedule('abandoned-cart-reminder-scan', '*/30 * * * *', ...)` posting to the reminder function; function picks carts where `created_at < now() - interval '6 hours'` and `reminder_sent_at is null` and `recovered = false`, enqueues one email each, updates `reminder_sent_at`. Requires adding a `reminder_sent_at` column via migration.
- Dashboard queries use `DISTINCT ON (message_id) ... ORDER BY message_id, created_at DESC` so multi-row lifecycles (`pending` → `sent`/`dlq`) collapse to one row per email, per the platform rule.
- Route guarded with existing `is_admin()` check pattern used elsewhere in `/admin/*`.

---

## Out of scope (ask if you want any of these added)

- Reply-to threading, marketing/newsletter campaigns, drip sequences (platform doesn't support marketing email)
- Attaching PDF invoices (React Email doesn't support attachments; will use a signed download link in the email instead if you want invoices)
- Editing templates from the admin UI (templates stay in code so they can be reviewed and version-controlled)
