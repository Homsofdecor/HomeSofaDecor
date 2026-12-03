import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/shipping-policy")({
  component: lazyRouteComponent(() => import("@/pages/ShippingPolicy")),
});
