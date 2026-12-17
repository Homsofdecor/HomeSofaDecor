import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { getFaqsFn } from "@/lib/faqs.functions";

const LazyFAQ = lazyRouteComponent(() => import("@/legacy-pages/FAQ"));

export const Route = createFileRoute("/_public/faq")({
  loader: async () => await getFaqsFn(),
  component: () => <LazyFAQ faqs={Route.useLoaderData()} />,
});
