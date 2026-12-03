
CREATE OR REPLACE VIEW public.product_reviews_admin AS
SELECT pr.*, p.name AS product_name, p.slug AS product_slug
FROM public.product_reviews pr
LEFT JOIN public.products p ON p.id = pr.product_id
WHERE public.is_admin();

REVOKE ALL ON public.product_reviews_admin FROM PUBLIC, anon;
GRANT SELECT ON public.product_reviews_admin TO authenticated;
