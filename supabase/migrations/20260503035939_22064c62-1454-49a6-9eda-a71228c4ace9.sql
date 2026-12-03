
-- 1. coupon_redemptions: owner-only + admin
DROP POLICY IF EXISTS "Users view own redemptions" ON public.coupon_redemptions;
CREATE POLICY "Users view own redemptions" ON public.coupon_redemptions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- 2. blog_posts: drafts admin-only
DROP POLICY IF EXISTS "Published blog posts are publicly readable" ON public.blog_posts;
CREATE POLICY "Published blog posts are publicly readable" ON public.blog_posts
  FOR SELECT USING (is_published = true OR public.is_admin());

-- 3. coupons: only active to public; admin sees all
DROP POLICY IF EXISTS "Active coupons readable" ON public.coupons;
CREATE POLICY "Active coupons readable" ON public.coupons
  FOR SELECT USING (is_active = true OR public.is_admin());

-- 4. testimonials: only active to public; admin sees all
DROP POLICY IF EXISTS "Active testimonials are publicly readable" ON public.testimonials;
CREATE POLICY "Active testimonials are publicly readable" ON public.testimonials
  FOR SELECT USING (is_active = true OR public.is_admin());

-- 5. product_reviews: hide customer_email column from anon/authenticated
REVOKE SELECT (customer_email) ON public.product_reviews FROM anon, authenticated;

-- 6. Storage policies: restrict mutations to admins
DROP POLICY IF EXISTS "Authenticated users can upload product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete product images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete media" ON storage.objects;

CREATE POLICY "Admins can upload product images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());
CREATE POLICY "Admins can update product images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());
CREATE POLICY "Admins can delete product images" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "Admins can upload media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Admins can update media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (bucket_id = 'media' AND public.is_admin());
CREATE POLICY "Admins can delete media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.is_admin());

-- 7. Add razorpay_order_id column for payment verification
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS razorpay_order_id text;
