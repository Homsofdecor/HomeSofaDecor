import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/services/")({
  component: lazyRouteComponent(() => import("@/legacy-pages/Services")),
});
