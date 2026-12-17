import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { noindexHeaders } from "@/lib/noindex-headers";

export const Route = createFileRoute("/thank-you-sofa")({
  headers: noindexHeaders,
  component: lazyRouteComponent(() => import("@/legacy-pages/ads/SofaThankYou")),
});
