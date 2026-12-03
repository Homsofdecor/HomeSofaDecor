import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/search-console")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminSearchConsole")),
});
