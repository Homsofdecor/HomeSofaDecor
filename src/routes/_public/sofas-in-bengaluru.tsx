import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofas-in-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/SofasInBengaluru")),
});
