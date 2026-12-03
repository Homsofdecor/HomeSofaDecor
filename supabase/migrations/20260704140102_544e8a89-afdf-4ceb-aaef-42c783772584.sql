
-- Remove public SELECT on base table (exposed customer_email). Public reads go through the safe view.
DROP POLICY IF EXISTS "Approved reviews readable via view" ON public.product_reviews;

-- Ensure the public view runs with invoker rights and excludes customer_email.
ALTER VIEW public.product_reviews_public SET (security_invoker = on);

-- Allow public roles to select the view; base table SELECT stays admin-only.
GRANT SELECT ON public.product_reviews_public TO anon, authenticated;
