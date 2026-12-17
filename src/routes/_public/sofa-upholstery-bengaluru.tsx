import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/sofa-upholstery-bengaluru")({
  component: lazyRouteComponent(() => import("@/legacy-pages/SofaUpholsteryBengaluru")),
});
