import { createFileRoute } from "@tanstack/react-router";
import { getProductListingFn } from "@/lib/catalog.functions";
import Products from "@/legacy-pages/Products";

export const Route = createFileRoute("/_public/products/")({
  loader: () => getProductListingFn(),
  component: () => {
    const data = Route.useLoaderData();
    return <Products initialProducts={data.products} initialTotal={data.total} />;
  },
});
