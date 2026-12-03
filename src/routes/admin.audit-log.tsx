import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/audit-log")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminAuditLog")),
});
