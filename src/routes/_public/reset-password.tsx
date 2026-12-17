import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { noindexHeaders } from "@/lib/noindex-headers";

export const Route = createFileRoute("/_public/reset-password")({
  headers: noindexHeaders,
  component: lazyRouteComponent(() => import("@/legacy-pages/ResetPassword")),
});
