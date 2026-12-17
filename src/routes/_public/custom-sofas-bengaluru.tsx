import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/custom-sofas-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/CustomSofasBengaluru")),
});
