import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/loyalty")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminLoyalty")),
});
