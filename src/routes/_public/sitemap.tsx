import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sitemap")({
  component: lazyRouteComponent(() => import("@/legacy-pages/Sitemap")),
});
