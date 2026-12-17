import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import NotFound from "@/legacy-pages/NotFound";
import { isServiceSlug } from "@/data/service-slugs";

const ServiceDetail = lazy(() => import("@/legacy-pages/ServiceDetail"));

export const Route = createFileRoute("/_public/services/$slug")({
  loader: ({ params }) => {
    if (!isServiceSlug(params.slug)) throw notFound();
    return { slug: params.slug };
  },
  component: () => (
    <Suspense fallback={null}>
      <ServiceDetail />
    </Suspense>
  ),
  notFoundComponent: () => <NotFound />,
  errorComponent: () => <NotFound />,
});
