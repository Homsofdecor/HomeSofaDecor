import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/loyalty")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminLoyalty")),
});
