import { ADMIN_NOTIFICATION_EMAIL, ADS_LEAD_EMAIL } from "@/config/business";

/**
 * Sender shown on notification emails. Resend allows sending from this
 * shared address with no setup; once a domain is verified in the Resend
 * dashboard (same pattern as the other pending DNS items in
 * CLIENT-INPUTS.md), swap this for something like
 * "HOMSOFADECOR <leads@homsofadecor.com>" for better deliverability/branding.
 * Set the RESEND_FROM_ADDRESS env var to switch sender without a code change.
 * Note: onboarding@resend.dev only delivers to the Resend account owner's own
 * email, so a verified domain is needed to reach any other inbox.
 */
const DEFAULT_FROM_ADDRESS = "HOMSOFADECOR Website <onboarding@resend.dev>";

export interface NotifyPayload {
  subject: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  /** 'ads_lp' routes the alert to ADS_LEAD_EMAIL. Anything else uses the admin inbox. */
  channel?: string | null;
  [key: string]: unknown;
}

function formatBody(payload: NotifyPayload): string {
  const { subject, name, email, phone, message, channel: _channel, ...rest } = payload;
  const lines: string[] = [];
  if (name) lines.push(`Name: ${name}`);
  if (phone) lines.push(`Phone: ${phone}`);
  if (email) lines.push(`Email: ${email}`);
  for (const [key, value] of Object.entries(rest)) {
    if (value === undefined || value === null || value === "") continue;
    lines.push(`${key}: ${value}`);
  }
  if (message) lines.push("", message);
  return lines.join("\n");
}

/**
 * Sends an admin notification via the Resend API (replaces the Formspree
 * integration removed 2026-10-02 - see CHANGELOG-CLIENT.md). Delivers to
 * ADMIN_NOTIFICATION_EMAIL (src/config/business.ts). Never throws - a notification
 * failure must not block the form/checkout flow that triggered it.
 *
 * Fails closed (logs and returns false) if RESEND_API_KEY isn't configured
 * yet - set it as an env var in Lovable once a Resend account exists; see
 * CLIENT-INPUTS.md.
 */
export async function sendAdminEmail(payload: NotifyPayload): Promise<boolean> {
  const apiKey = process.env["RESEND2_API_KEY"] || process.env["RESEND_API_KEY"];
  if (!apiKey) {
    console.error("sendAdminEmail: RESEND2_API_KEY not configured - notification not sent", {
      subject: payload.subject,
    });
    return false;
  }
  const from = process.env["RESEND_FROM_ADDRESS"] || DEFAULT_FROM_ADDRESS;
  const send = async (to: string, subject: string): Promise<boolean> => {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject,
          text: formatBody(payload),
          ...(payload.email ? { reply_to: String(payload.email) } : {}),
        }),
      });
      if (!res.ok) {
        console.error("sendAdminEmail: Resend API error", res.status, to, await res.text().catch(() => ""));
        return false;
      }
      return true;
    } catch (e) {
      console.error("sendAdminEmail failed", e);
      return false;
    }
  };

  if (payload.channel === "ads_lp") {
    // Ads leads go to ADS_LEAD_EMAIL. While the sender is the shared
    // onboarding@resend.dev address, Resend only delivers to the account
    // owner's own inbox, so that send can be refused (403). Fall back to the
    // admin inbox so a paid lead is never lost.
    if (await send(ADS_LEAD_EMAIL, payload.subject)) return true;
    return send(ADMIN_NOTIFICATION_EMAIL, `${payload.subject} (ads inbox delivery failed)`);
  }
  return send(ADMIN_NOTIFICATION_EMAIL, payload.subject);
}
