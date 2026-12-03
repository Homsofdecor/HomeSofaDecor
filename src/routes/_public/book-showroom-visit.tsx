import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/book-showroom-visit")({
  component: lazyRouteComponent(() => import("@/pages/BookShowroomVisit")),
});
