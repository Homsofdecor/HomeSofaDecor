
-- 1. Tighten abandoned_carts UPDATE (was USING true)
DROP POLICY IF EXISTS "Anyone can update own cart by email" ON public.abandoned_carts;
CREATE POLICY "Admin updates carts" ON public.abandoned_carts
  FOR UPDATE TO authenticated USING (is_admin()) WITH CHECK (is_admin());

-- 2. Storage: drop broad SELECT policies on public buckets (public CDN URLs still work)
DROP POLICY IF EXISTS "Anyone can view product images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media" ON storage.objects;

-- 3. Revoke EXECUTE on SECURITY DEFINER functions that should only run as triggers / service role
REVOKE EXECUTE ON FUNCTION public.decrement_product_stock(jsonb) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.log_order_status_change() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.generate_order_number() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM anon, authenticated, public;
