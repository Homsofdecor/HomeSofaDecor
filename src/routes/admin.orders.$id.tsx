import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/orders/$id")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminOrderDetail")),
});
