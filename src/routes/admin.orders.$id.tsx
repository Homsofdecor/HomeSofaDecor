import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/orders/$id")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminOrderDetail")),
});
