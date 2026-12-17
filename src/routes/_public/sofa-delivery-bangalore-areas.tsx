import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-delivery-bangalore-areas")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/SofaDeliveryBangalore")),
});
