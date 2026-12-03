
-- PRODUCTS
DROP POLICY IF EXISTS "Admin can insert products" ON public.products;
DROP POLICY IF EXISTS "Admin can update products" ON public.products;
DROP POLICY IF EXISTS "Admin can delete products" ON public.products;
CREATE POLICY "Admin can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update products" ON public.products FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete products" ON public.products FOR DELETE TO authenticated USING (public.is_admin());

-- CATEGORIES
DROP POLICY IF EXISTS "Admin can insert categories" ON public.categories;
DROP POLICY IF EXISTS "Admin can update categories" ON public.categories;
DROP POLICY IF EXISTS "Admin can delete categories" ON public.categories;
CREATE POLICY "Admin can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update categories" ON public.categories FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete categories" ON public.categories FOR DELETE TO authenticated USING (public.is_admin());

-- BLOG POSTS
DROP POLICY IF EXISTS "Admin can insert blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Admin can update blog posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Admin can delete blog posts" ON public.blog_posts;
CREATE POLICY "Admin can insert blog posts" ON public.blog_posts FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update blog posts" ON public.blog_posts FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete blog posts" ON public.blog_posts FOR DELETE TO authenticated USING (public.is_admin());

-- ORDERS (admin read/update; user view-own already added)
DROP POLICY IF EXISTS "Admin can read orders" ON public.orders;
DROP POLICY IF EXISTS "Admin can update orders" ON public.orders;
CREATE POLICY "Admin can read orders" ON public.orders FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can update orders" ON public.orders FOR UPDATE TO authenticated USING (public.is_admin());

-- ENQUIRIES
DROP POLICY IF EXISTS "Admin can read enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admin can update enquiries" ON public.enquiries;
DROP POLICY IF EXISTS "Admin can delete enquiries" ON public.enquiries;
CREATE POLICY "Admin can read enquiries" ON public.enquiries FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can update enquiries" ON public.enquiries FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete enquiries" ON public.enquiries FOR DELETE TO authenticated USING (public.is_admin());

-- TESTIMONIALS
DROP POLICY IF EXISTS "Admin can insert testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admin can update testimonials" ON public.testimonials;
DROP POLICY IF EXISTS "Admin can delete testimonials" ON public.testimonials;
CREATE POLICY "Admin can insert testimonials" ON public.testimonials FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update testimonials" ON public.testimonials FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete testimonials" ON public.testimonials FOR DELETE TO authenticated USING (public.is_admin());

-- MEDIA LIBRARY
DROP POLICY IF EXISTS "Admin can read media" ON public.media_library;
DROP POLICY IF EXISTS "Admin can insert media" ON public.media_library;
DROP POLICY IF EXISTS "Admin can update media" ON public.media_library;
DROP POLICY IF EXISTS "Admin can delete media" ON public.media_library;
CREATE POLICY "Admin can read media" ON public.media_library FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can insert media" ON public.media_library FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update media" ON public.media_library FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete media" ON public.media_library FOR DELETE TO authenticated USING (public.is_admin());

-- SITE SETTINGS (public read stays open)
DROP POLICY IF EXISTS "Admin can read site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin can insert site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin can update site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admin can delete site settings" ON public.site_settings;
CREATE POLICY "Admin can insert site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update site settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete site settings" ON public.site_settings FOR DELETE TO authenticated USING (public.is_admin());

-- CUSTOM SCRIPTS
DROP POLICY IF EXISTS "Admin can read custom scripts" ON public.custom_scripts;
DROP POLICY IF EXISTS "Admin can insert custom scripts" ON public.custom_scripts;
DROP POLICY IF EXISTS "Admin can update custom scripts" ON public.custom_scripts;
DROP POLICY IF EXISTS "Admin can delete custom scripts" ON public.custom_scripts;
CREATE POLICY "Admin can read custom scripts" ON public.custom_scripts FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can insert custom scripts" ON public.custom_scripts FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update custom scripts" ON public.custom_scripts FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete custom scripts" ON public.custom_scripts FOR DELETE TO authenticated USING (public.is_admin());

-- SUBSCRIBERS
DROP POLICY IF EXISTS "Admin can read subscribers" ON public.subscribers;
DROP POLICY IF EXISTS "Admin can delete subscribers" ON public.subscribers;
CREATE POLICY "Admin can read subscribers" ON public.subscribers FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete subscribers" ON public.subscribers FOR DELETE TO authenticated USING (public.is_admin());

-- COUPONS (lock the admin-only rows)
DROP POLICY IF EXISTS "Admin can insert coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin can update coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin can delete coupons" ON public.coupons;
CREATE POLICY "Admin can insert coupons" ON public.coupons FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin can update coupons" ON public.coupons FOR UPDATE TO authenticated USING (public.is_admin());
CREATE POLICY "Admin can delete coupons" ON public.coupons FOR DELETE TO authenticated USING (public.is_admin());
