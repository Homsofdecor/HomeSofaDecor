/**
 * Isomorphic HTML sanitiser for admin-authored rich text.
 *
 * DOMPurify needs a real DOM, so it throws during SSR. This runs the same
 * deterministic string-based cleanup on the server and the client, which
 * keeps the markup identical across hydration.
 */
const BLOCK_TAGS = /<\s*(script|style|iframe|object|embed|link|meta|form)\b[\s\S]*?(<\s*\/\s*\1\s*>|$)/gi;
const SELF_CLOSING_BLOCKED = /<\s*(script|style|iframe|object|embed|link|meta|form)\b[^>]*\/?>/gi;
const EVENT_ATTRS = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_URLS = /\s(href|src|xlink:href)\s*=\s*("|')\s*javascript:[^"']*\2/gi;

export function sanitizeHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(BLOCK_TAGS, "")
    .replace(SELF_CLOSING_BLOCKED, "")
    .replace(EVENT_ATTRS, "")
    .replace(JS_URLS, "");
}
