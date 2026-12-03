import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/blog/edit/$id")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminBlogEditor")),
});
