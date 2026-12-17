import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-cum-bed-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/SofaCumBedBengaluru")),
});
