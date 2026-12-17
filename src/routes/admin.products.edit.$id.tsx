import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/products/edit/$id")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminProductEditor")),
});
