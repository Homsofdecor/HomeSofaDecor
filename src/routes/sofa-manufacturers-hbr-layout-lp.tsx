import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/sofa-manufacturers-hbr-layout-lp")({
  component: lazyRouteComponent(() => import("@/legacy-pages/ads/SofaManufacturersLp")),
});
