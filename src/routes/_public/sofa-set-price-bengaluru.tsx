import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-set-price-bengaluru")({
  component: lazyRouteComponent(() => import("@/pages/landing/SofaSetPriceBengaluru")),
});
