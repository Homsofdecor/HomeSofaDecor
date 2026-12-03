import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/shoaib-khan-founder")({
  component: lazyRouteComponent(() => import("@/pages/ShoaibKhanFounder")),
});
