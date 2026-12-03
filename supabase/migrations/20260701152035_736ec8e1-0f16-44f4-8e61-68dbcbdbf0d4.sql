
REVOKE SELECT ON public.product_reviews FROM anon, authenticated;
GRANT SELECT (id, product_id, user_id, customer_name, rating, title, body,
              is_verified_purchase, is_approved, created_at, updated_at)
  ON public.product_reviews TO anon, authenticated;
GRANT INSERT ON public.product_reviews TO anon, authenticated;
GRANT ALL ON public.product_reviews TO service_role;
