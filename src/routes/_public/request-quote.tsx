import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/request-quote")({
  component: lazyRouteComponent(() => import("@/legacy-pages/RequestQuote")),
});
