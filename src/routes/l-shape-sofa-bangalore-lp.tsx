import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/l-shape-sofa-bangalore-lp")({
  component: lazyRouteComponent(() => import("@/legacy-pages/ads/LShapeSofaLp")),
});
