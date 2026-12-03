import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/scripts")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminScripts")),
});
