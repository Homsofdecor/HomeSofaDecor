import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/wood-polishing")({
  component: lazyRouteComponent(() => import("@/legacy-pages/WoodPolishing")),
});
