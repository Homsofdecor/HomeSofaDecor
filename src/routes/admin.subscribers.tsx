import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/subscribers")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminSubscribers")),
});
