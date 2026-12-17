import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/audit-log")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminAuditLog")),
});
