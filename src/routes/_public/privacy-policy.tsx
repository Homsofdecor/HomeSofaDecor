import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/privacy-policy")({
  component: lazyRouteComponent(() => import("@/pages/PrivacyPolicy")),
});
