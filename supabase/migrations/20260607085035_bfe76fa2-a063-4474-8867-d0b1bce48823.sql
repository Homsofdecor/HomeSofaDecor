
-- Fix 1: coupon_redemptions - restrict INSERT to service role only (edge functions handle this)
DROP POLICY IF EXISTS "Service can insert redemptions" ON public.coupon_redemptions;
-- No INSERT policy = only service_role (bypasses RLS) can insert

-- Fix 2: coupons - restrict public columns
DROP POLICY IF EXISTS "Active coupons readable" ON public.coupons;
-- Admin-only via existing admin policies; public validation goes through validate-coupon edge function
CREATE POLICY "Admin can read coupons"
ON public.coupons FOR SELECT
TO authenticated
USING (is_admin());

-- Fix 3: categories - hide inactive from public
DROP POLICY IF EXISTS "Categories are publicly readable" ON public.categories;
CREATE POLICY "Active categories public"
ON public.categories FOR SELECT
USING (is_active = true OR is_admin());

-- Fix 4: products - hide inactive from public
DROP POLICY IF EXISTS "Products are publicly readable" ON public.products;
CREATE POLICY "Active products public"
ON public.products FOR SELECT
USING (is_active = true OR is_admin());
