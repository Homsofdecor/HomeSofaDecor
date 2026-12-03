import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/wooden-polishing")({
  component: lazyRouteComponent(() => import("@/pages/WoodenPolishing")),
});
