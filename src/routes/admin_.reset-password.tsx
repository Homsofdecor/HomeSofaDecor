import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin_/reset-password")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/ResetPassword")),
});
