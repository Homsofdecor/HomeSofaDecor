import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const getProductSchema = z.object({
  slug: z.string().trim().min(1).max(300),
});

/**
 * Server-side product fetch for the product detail route.
 * Returns the product with its category, or a redirect target for stale slugs.
 */
export const getProductBySlugFn = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => getProductSchema.parse(input))
  .handler(async ({ data }) => {
    const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
    const supabase = await getPublicReadSupabase();

    const { data: product } = await supabase
      .from("products")
      .select("*, categories(name, slug)")
      .eq("slug", data.slug)
      .eq("is_active", true)
      .maybeSingle();

    if (product) return { product, redirectTo: null };

    // Stale slug: look for a redirect before giving up.
    const { data: redirect } = await supabase
      .from("slug_redirects")
      .select("new_slug")
      .eq("entity_type", "product")
      .eq("old_slug", data.slug)
      .maybeSingle();

    return { product: null, redirectTo: redirect?.new_slug ?? null };
  });
