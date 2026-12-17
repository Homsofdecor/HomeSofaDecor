import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/sofa-sets-bangalore-lp")({
  component: lazyRouteComponent(() => import("@/legacy-pages/ads/SofaSetsLp")),
});
