import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/email-templates")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminEmailTemplates")),
});
