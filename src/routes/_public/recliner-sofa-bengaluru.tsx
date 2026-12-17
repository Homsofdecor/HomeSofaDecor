import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/recliner-sofa-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/ReclinerSofaBengaluru")),
});
