import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/coupons")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminCoupons")),
});
