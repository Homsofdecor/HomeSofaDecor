import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/wooden-sofa-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/WoodenSofaBengaluru")),
});
