import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const slugSchema = z.object({ slug: z.string().trim().min(1).max(300) });

export const PER_PAGE = 12;

/**
 * Server-side category page data so the HTML, meta tags and ItemList JSON-LD
 * are resolved before the response is sent (no soft-404s, no loading shell).
 */
export const getCategoryPageFn = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => slugSchema.parse(input))
  .handler(async ({ data }) => {
    const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
    const supabase = await getPublicReadSupabase();

    const { data: category } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", data.slug)
      .maybeSingle();

    if (!category) {
      const { data: redirect } = await supabase
        .from("slug_redirects")
        .select("new_slug")
        .eq("entity_type", "category")
        .eq("old_slug", data.slug)
        .maybeSingle();
      return { category: null, products: [], total: 0, minPrice: null, redirectTo: redirect?.new_slug ?? null };
    }

    const { data: products, count } = await supabase
      .from("products")
      .select("*", { count: "exact" })
      .eq("category_id", category.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })
      .range(0, PER_PAGE - 1);

    const { data: priceRows } = await supabase
      .from("products")
      .select("price,sale_price")
      .eq("category_id", category.id)
      .eq("is_active", true);

    const prices = (priceRows || [])
      .map((p: any) => Number(p.sale_price ?? p.price))
      .filter((n: number) => n > 0);

    return {
      category,
      products: products || [],
      total: count || 0,
      minPrice: prices.length ? Math.min(...prices) : null,
      redirectTo: null,
    };
  });

/** Server-side default shop listing (page 1, newest first) for SSR ItemList. */
export const getProductListingFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
  const supabase = await getPublicReadSupabase();
  const { data: products, count } = await supabase
    .from("products")
    .select("*", { count: "exact" })
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(0, PER_PAGE - 1);
  return { products: products || [], total: count || 0 };
});

/**
 * Server-side homepage catalogue data (categories + featured products).
 * Previously the homepage fetched both client-side only, so the initial HTML
 * had no real categories/products yet - it showed 8 pulsing skeletons and,
 * for products, hardcoded placeholder cards ("Elegant L-Shape Sofa" etc. with
 * invented prices and generic /products links) until hydration swapped in
 * real data. Resolving this server-side means the first response already has
 * the real catalogue.
 */
export const getHomePageDataFn = createServerFn({ method: "GET" }).handler(async () => {
  const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
  const supabase = await getPublicReadSupabase();
  const [categoryResult, productResult] = await Promise.all([
    supabase.from("categories").select("*").eq("is_active", true).order("display_order"),
    supabase.from("products").select("*").eq("is_featured", true).eq("is_active", true).limit(8),
  ]);

  if (categoryResult.error) {
    console.error("homepage categories query failed", categoryResult.error);
  }
  if (productResult.error) {
    console.error("homepage featured products query failed", productResult.error);
  }

  return {
    categories: categoryResult.error ? undefined : categoryResult.data ?? [],
    featuredProducts: productResult.error ? undefined : productResult.data ?? [],
  };
});
