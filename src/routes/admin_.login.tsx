import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin_/login")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminLogin")),
});
