import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/abandoned-carts")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminAbandonedCarts")),
});
