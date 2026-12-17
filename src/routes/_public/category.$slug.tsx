import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import NotFound from "@/legacy-pages/NotFound";
import { getCategoryPageFn } from "@/lib/catalog.functions";

import CategoryPage from "@/legacy-pages/CategoryPage";

export const Route = createFileRoute("/_public/category/$slug")({
  loader: async ({ params }) => {
    const result = await getCategoryPageFn({ data: { slug: params.slug } });
    if (result.redirectTo) {
      throw redirect({ to: "/category/$slug", params: { slug: result.redirectTo } });
    }
    if (!result.category) throw notFound();
    return result;
  },
  component: () => {
    const data = Route.useLoaderData();
    return (
      <CategoryPage
        category={data.category}
        initialProducts={data.products}
        initialTotal={data.total}
        minPriceFromLoader={data.minPrice}
      />
    );
  },
  notFoundComponent: () => <NotFound />,
  errorComponent: () => <NotFound />,
});
