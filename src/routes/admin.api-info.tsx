import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/api-info")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminApiInfo")),
});
