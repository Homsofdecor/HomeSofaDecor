import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { noindexHeaders } from "@/lib/noindex-headers";

export const Route = createFileRoute("/_public/order-confirmation/$id")({
  headers: noindexHeaders,
  component: lazyRouteComponent(() => import("@/legacy-pages/OrderConfirmation")),
});
