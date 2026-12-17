import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/dashboard")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminDashboard")),
});
