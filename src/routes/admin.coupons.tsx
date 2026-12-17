import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/coupons")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminCoupons")),
});
