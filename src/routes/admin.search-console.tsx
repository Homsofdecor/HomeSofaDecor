import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/search-console")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminSearchConsole")),
});
