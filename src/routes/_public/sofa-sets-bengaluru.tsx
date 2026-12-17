import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-sets-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/landing/SofaSetsBengaluru")),
});
