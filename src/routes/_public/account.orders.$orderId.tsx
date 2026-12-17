import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { noindexHeaders } from "@/lib/noindex-headers";

export const Route = createFileRoute("/_public/account/orders/$orderId")({
  headers: noindexHeaders,
  component: lazyRouteComponent(() => import("@/legacy-pages/AccountOrderDetail")),
});
