import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin_/forgot-password")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/ForgotPassword")),
});
