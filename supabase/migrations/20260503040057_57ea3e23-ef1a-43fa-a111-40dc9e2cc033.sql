
GRANT SELECT (customer_email) ON public.product_reviews TO authenticated;
-- anon remains revoked so unauthenticated public cannot read emails
