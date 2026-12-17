import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/testimonials")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminTestimonials")),
});
