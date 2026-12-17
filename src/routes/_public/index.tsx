import { createFileRoute } from "@tanstack/react-router";
import Index from "@/legacy-pages/Index";
import { getHomePageDataFn } from "@/lib/catalog.functions";

export const Route = createFileRoute("/_public/")({
  loader: () => getHomePageDataFn(),
  component: () => {
    const data = Route.useLoaderData();
    return <Index initialCategories={data.categories} initialFeaturedProducts={data.featuredProducts} />;
  },
});
