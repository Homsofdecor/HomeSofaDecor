import { createFileRoute, notFound, redirect, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { getProductBySlugFn } from "@/lib/products.functions";
import SEOHead from "@/components/SEOHead";

import ProductDetail from "@/legacy-pages/ProductDetail";

export const Route = createFileRoute("/_public/products/$slug")({
  loader: async ({ params }) => {
    const result = await getProductBySlugFn({ data: { slug: params.slug } });
    if (result.redirectTo) {
      throw redirect({
        to: "/products/$slug",
        params: { slug: result.redirectTo },
      });
    }
    if (!result.product) throw notFound();
    return result.product;
  },
  component: () => {
    const product = Route.useLoaderData();
    return <ProductDetail product={product} />;
  },
  errorComponent: ProductError,
  notFoundComponent: ProductNotFound,
});

function ProductError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-lg text-muted-foreground">Something went wrong loading this product.</p>
      <div className="flex justify-center gap-3 mt-4">
        <button
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Try again
        </button>
        <Button asChild variant="outline">
          <Link to="/products">Back to shop</Link>
        </Button>
      </div>
    </div>
  );
}

function ProductNotFound() {
  const { slug } = Route.useParams();
  return (
    <>
    <SEOHead title="Product Not Found - HOMSOFADECOR" description="This product could not be found." noIndex />
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-lg text-muted-foreground">
        Product <span className="font-medium">{slug}</span> not found.
      </p>
      <Button asChild variant="outline" className="mt-4">
        <Link to="/products">Back to Shop</Link>
      </Button>
    </div>
    </>
  );
}
