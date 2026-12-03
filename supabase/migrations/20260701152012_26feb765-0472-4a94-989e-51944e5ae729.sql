
-- 1) Orders: only service_role can insert (edge function handles it)
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;

-- 2) Product reviews: replace public policy with admin-only, expose public view without email
DROP POLICY IF EXISTS "Approved reviews public" ON public.product_reviews;

CREATE POLICY "Admins can read all reviews"
  ON public.product_reviews FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE OR REPLACE VIEW public.product_reviews_public
WITH (security_invoker = true) AS
SELECT id, product_id, user_id, customer_name, rating, title, body,
       is_verified_purchase, is_approved, created_at, updated_at
FROM public.product_reviews
WHERE is_approved = true;

-- The view needs an underlying SELECT policy for anon/auth on approved rows.
CREATE POLICY "Approved reviews readable via view"
  ON public.product_reviews FOR SELECT
  TO anon, authenticated
  USING (is_approved = true);

GRANT SELECT ON public.product_reviews_public TO anon, authenticated;

-- 3) Abandoned carts: remove public insert (edge function will handle)
DROP POLICY IF EXISTS "Anyone can save cart" ON public.abandoned_carts;

-- 4) Site settings: whitelist safe public keys
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;

CREATE POLICY "Public can read safe site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (key = ANY (ARRAY[
    'address','business_name','default_shipping_cost','email',
    'free_shipping_pincode_prefix','free_shipping_threshold',
    'phone1','phone2','seo_default_description','seo_title_suffix',
    'social_facebook','social_instagram','social_linkedin',
    'social_pinterest','social_twitter','tagline',
    'trust_craftsmen','trust_customers','trust_designs','trust_years',
    'whatsapp_number'
  ]));

CREATE POLICY "Admins can read all site settings"
  ON public.site_settings FOR SELECT
  TO authenticated
  USING (public.is_admin());
