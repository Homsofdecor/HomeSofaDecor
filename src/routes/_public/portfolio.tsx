import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/portfolio")({
  component: lazyRouteComponent(() => import("@/legacy-pages/Gallery")),
});
