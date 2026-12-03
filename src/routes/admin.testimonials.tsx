import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/testimonials")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminTestimonials")),
});
