import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Trailing-slash URLs must collapse with a permanent redirect; the router's
// built-in normalization answers 307, which Google treats as non-canonical.
const trailingSlashMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    const target = url.pathname.replace(/\/+$/, "") + url.search;
    return new Response(null, { status: 301, headers: { location: target || "/" } });
  }
  return next();
});

// Pre-TanStack-migration URLs Google still has indexed that no longer match
// any route (confirmed 404 as of 2026-09-16). Redirect straight to the
// current equivalent in one hop - matched with any trailing slash stripped,
// so "/shop" and "/shop/" both land on the same 301, ahead of
// trailingSlashMiddleware so there is never a double redirect.
const LEGACY_REDIRECTS: Record<string, string> = {
  "/shop": "/products",
  "/commercial-upholstery": "/services/commercial-upholstery",
  "/royal-sofa": "/category/royal-sofas",
  "/bed-repair": "/services",
  // Confirmed 404s from the 2026-09-22 site audit. /upholstery and
  // /custom-sofas are absolute-URL anchors baked into ~100 blog posts'
  // stored content each (blog automation template, not something a route
  // fix in the post body can reach) - since they're plain <a href> tags,
  // not router Links, every click is a real HTTP request this middleware
  // sees. /category/dining-sets and /category/fabric-sofas short-circuit
  // here too, ahead of the category loader's own slug_redirects lookup.
  "/services/customised-sofas": "/services/custom-sofa-manufacturing",
  "/custom-sofas": "/custom-sofa-manufacturers-bengaluru",
  "/upholstery": "/services/sofa-upholstery",
  "/category/dining-sets": "/category/dining-tables",
  // No category named "fabric sofas" exists or ever has - 32 of 71 active
  // products are fabric, so this sends real, populated results instead of
  // inventing a category or 404ing.
  "/category/fabric-sofas": "/products?material=fabric",
  // No current page or stored content produces this exact path - Google
  // has it indexed from before the TanStack migration, same as the other
  // entries above. Sent to the canonical About route.
  "/blog/about%20HOMSOFADECOR": "/about-homsofadecor",
};

const legacyUrlRedirectMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);
  const normalized = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const target = LEGACY_REDIRECTS[normalized];
  if (target) {
    return new Response(null, { status: 301, headers: { location: target } });
  }
  return next();
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [legacyUrlRedirectMiddleware, trailingSlashMiddleware, errorMiddleware, csrfMiddleware],
}));