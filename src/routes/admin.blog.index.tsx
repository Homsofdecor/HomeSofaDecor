import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/blog/")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminBlog")),
});
