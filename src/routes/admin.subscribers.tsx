import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/subscribers")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminSubscribers")),
});
