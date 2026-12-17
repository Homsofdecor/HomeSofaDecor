import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/custom-sofa-manufacturers-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/CustomSofaManufacturersBengaluru")),
});
