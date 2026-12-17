import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/custom-sofa-quote")({
  component: lazyRouteComponent(() => import("@/legacy-pages/CustomSofaQuoteLanding")),
});
