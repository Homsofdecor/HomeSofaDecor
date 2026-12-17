import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/faqs")({
  component: lazyRouteComponent(() => import("@/legacy-pages/admin/AdminFaqs")),
});
