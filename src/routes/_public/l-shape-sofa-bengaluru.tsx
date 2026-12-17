import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/l-shape-sofa-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/LShapeSofaBengaluru")),
});
