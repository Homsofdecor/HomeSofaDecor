import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/returns-policy")({
  component: lazyRouteComponent(() => import("@/legacy-pages/ReturnsPolicy")),
});
