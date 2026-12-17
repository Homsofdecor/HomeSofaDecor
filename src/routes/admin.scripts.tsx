import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/scripts")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminScripts")),
});
