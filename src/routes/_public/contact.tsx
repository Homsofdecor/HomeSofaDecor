import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/contact")({
  component: lazyRouteComponent(() => import("@/legacy-pages/Contact")),
});
