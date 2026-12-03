import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/wooden-sofa-bengaluru")({
  component: lazyRouteComponent(() => import("@/pages/landing/WoodenSofaBengaluru")),
});
