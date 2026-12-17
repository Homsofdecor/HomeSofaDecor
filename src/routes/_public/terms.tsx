import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/terms")({
  component: lazyRouteComponent(() => import("@/legacy-pages/Terms")),
});
