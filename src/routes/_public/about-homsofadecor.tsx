import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/about-homsofadecor")({
  component: lazyRouteComponent(() => import("@/pages/AboutHomsofadecor")),
});
