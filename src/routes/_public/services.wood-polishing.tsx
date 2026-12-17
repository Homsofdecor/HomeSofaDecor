import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/services/wood-polishing")({
  component: lazyRouteComponent(() => import("@/legacy-pages/WoodPolishingService")),
});
