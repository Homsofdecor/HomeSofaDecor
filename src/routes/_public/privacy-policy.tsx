import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/privacy-policy")({
  component: lazyRouteComponent(() => import("@/legacy-pages/PrivacyPolicy")),
});
