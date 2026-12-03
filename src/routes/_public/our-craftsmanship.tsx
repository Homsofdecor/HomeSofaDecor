import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/our-craftsmanship")({
  component: lazyRouteComponent(() => import("@/pages/OurCraftsmanship")),
});
