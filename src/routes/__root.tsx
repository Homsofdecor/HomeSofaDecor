import { useEffect } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { HelmetProvider } from "@/lib/helmet-compat";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import UrlNormalizer from "@/components/UrlNormalizer";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { logClientIssueFn } from "@/lib/error-log.functions";
import appCss from "../styles.css?url";

// ported from index.html - GTM container
const GTM_SNIPPET = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-TMFD5D9Q');`;

// ported from index.html - GA4 (loaded alongside GTM; see historical note in repo).
// AW-18510815919 is the Google Ads account tag: without this config the
// conversion events sent from the ad landing pages have no destination.
const GA4_SNIPPET = `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-XXWK1ER0BL');gtag('config', 'AW-18510815919');`;

// ported from index.html - Meta Pixel (stock snippet; do not defer, see prior regression)
const META_PIXEL_SNIPPET = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init', '1330370715343118');fbq('track', 'PageView');`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      // NOTE: per-route <title>/<meta name="description"> come from SEOHead so
      // each URL self-describes; no root defaults, to avoid duplicate tags.
      { name: "author", content: "HOMSOFADECOR" },
      { name: "google-site-verification", content: "aSnsxUm9qwitLtLsGPfIEA-vKZ8P9exbLdRwjaFlM8M" },
      { name: "theme-color", content: "#2D5A3D" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "HomSofa" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "HOMSOFADECOR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@ShoaibK58867369" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/icons/icon-192.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://www.googletagmanager.com" },
      { rel: "preconnect", href: "https://vqvupyzaqkpkypwxmvpl.supabase.co" },
      // Was a CSS @import in styles.css - that blocks on the whole stylesheet
      // loading before the browser even learns this URL exists. As a <link>
      // it's discovered immediately from the initial HTML, in parallel with
      // the preconnects above (measured 863ms render-blocking savings).
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
      // The specific weights the 2026-09-22 audit measured causing layout
      // shift on the homepage category heading/body text when the fallback
      // font swaps to these after load - preloading shrinks that window.
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "https://fonts.gstatic.com/s/plusjakartasans/v12/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yygg_vb.woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "https://fonts.gstatic.com/s/outfit/v15/QGYvz_MVcBeNP4NJtEtqUYLknw.woff2",
        crossOrigin: "anonymous",
      },
      {
        // Homepage LCP preload - keep in sync with src/components/home/heroAssets.ts
        rel: "preload",
        as: "image",
        type: "image/avif",
        href: "/hero/hero-curved-sectional-1200w.avif",
        imageSrcSet:
          "/hero/hero-curved-sectional-800w.avif 800w, /hero/hero-curved-sectional-1200w.avif 1200w, /hero/hero-curved-sectional-1600w.avif 1600w",
        imageSizes: "100vw",
        fetchPriority: "high",
      },
    ],
    scripts: [
      { children: GTM_SNIPPET },
      { src: "https://www.googletagmanager.com/gtag/js?id=G-XXWK1ER0BL", async: true },
      { children: GA4_SNIPPET },
      { children: META_PIXEL_SNIPPET },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => <NotFound />,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {/* ported from index.html - GTM + Meta Pixel noscript fallbacks */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-TMFD5D9Q"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1330370715343118&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <CartProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <UrlNormalizer />
              <Outlet />
            </TooltipProvider>
          </CartProvider>
        </AuthProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const logClientIssue = useServerFn(logClientIssueFn);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    logClientIssue({
      data: {
        kind: "runtime_error",
        path: typeof window !== "undefined" ? window.location.pathname : "unknown",
        message: error instanceof Error ? error.message : String(error),
        referrer: typeof document !== "undefined" ? document.referrer : undefined,
      },
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        <h1 className="font-heading text-2xl font-bold text-foreground mb-2">
          This page didn't load
        </h1>
        <p className="text-muted-foreground mb-6 text-sm">
          An unexpected error occurred. You can try again or head back home.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <a
            href="/"
            className="border border-border text-foreground px-4 py-2 rounded-md text-sm font-medium"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}