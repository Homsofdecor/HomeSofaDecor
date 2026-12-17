import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/blog/")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminBlog")),
});
