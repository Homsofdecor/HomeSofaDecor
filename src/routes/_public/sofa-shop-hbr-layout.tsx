import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-shop-hbr-layout")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/SofaShopHbrLayout")),
});
