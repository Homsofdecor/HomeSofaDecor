import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/questions")({
  component: lazyRouteComponent(() => import("@/pages/admin/AdminQuestions")),
});
