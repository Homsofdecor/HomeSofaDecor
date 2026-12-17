import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/customer-reviews")({
  component: lazyRouteComponent(() => import("@/legacy-pages/CustomerReviews")),
});
