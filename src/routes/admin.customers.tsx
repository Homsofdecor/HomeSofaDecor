import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/customers")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminCustomers")),
});
