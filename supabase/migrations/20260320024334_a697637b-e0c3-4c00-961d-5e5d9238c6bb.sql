
-- Create update_updated_at function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- 1. Categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image TEXT,
  parent_id UUID REFERENCES public.categories(id),
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories are publicly readable" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admin can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update categories" ON public.categories FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete categories" ON public.categories FOR DELETE TO authenticated USING (true);

-- 2. Products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  short_description TEXT,
  price NUMERIC NOT NULL,
  sale_price NUMERIC,
  category_id UUID REFERENCES public.categories(id),
  subcategory TEXT,
  images TEXT[],
  thumbnail TEXT,
  sku TEXT UNIQUE,
  stock_status TEXT NOT NULL DEFAULT 'in_stock',
  stock_quantity INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  material TEXT,
  dimensions TEXT,
  color TEXT,
  seating_capacity TEXT,
  warranty TEXT,
  weight TEXT,
  meta_title TEXT,
  meta_description TEXT,
  meta_keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Products are publicly readable" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update products" ON public.products FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete products" ON public.products FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 3. Orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  shipping_city TEXT,
  shipping_state TEXT,
  shipping_pincode TEXT,
  items JSONB NOT NULL,
  subtotal NUMERIC,
  shipping_cost NUMERIC DEFAULT 0,
  total NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT,
  payment_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can read orders" ON public.orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can update orders" ON public.orders FOR UPDATE TO authenticated USING (true);

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-generate order numbers
CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS TRIGGER AS $$
DECLARE
  next_num INTEGER;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(order_number FROM 5) AS INTEGER)), 10000) + 1
  INTO next_num FROM public.orders WHERE order_number IS NOT NULL;
  NEW.order_number := 'HSD-' || next_num;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER set_order_number BEFORE INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.generate_order_number();

-- 4. Blog posts table
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content TEXT,
  excerpt TEXT,
  featured_image TEXT,
  author_name TEXT DEFAULT 'Shoaib Khan',
  author_bio TEXT DEFAULT 'Founder of HOMSOFADECOR with 10+ years of experience in furniture manufacturing and interior design in Bengaluru.',
  category TEXT,
  tags TEXT[],
  is_published BOOLEAN DEFAULT false,
  meta_title TEXT,
  meta_description TEXT,
  meta_keywords TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published blog posts are publicly readable" ON public.blog_posts FOR SELECT USING (is_published = true OR (SELECT auth.uid()) IS NOT NULL);
CREATE POLICY "Admin can insert blog posts" ON public.blog_posts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update blog posts" ON public.blog_posts FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete blog posts" ON public.blog_posts FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Site settings table
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read site settings" ON public.site_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can insert site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update site settings" ON public.site_settings FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete site settings" ON public.site_settings FOR DELETE TO authenticated USING (true);

-- 6. Custom scripts table
CREATE TABLE public.custom_scripts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  script_code TEXT,
  placement TEXT NOT NULL DEFAULT 'head',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.custom_scripts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read custom scripts" ON public.custom_scripts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can insert custom scripts" ON public.custom_scripts FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update custom scripts" ON public.custom_scripts FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete custom scripts" ON public.custom_scripts FOR DELETE TO authenticated USING (true);

-- 7. Enquiries table
CREATE TABLE public.enquiries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  message TEXT,
  product_id UUID REFERENCES public.products(id),
  source_page TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create enquiries" ON public.enquiries FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can read enquiries" ON public.enquiries FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can update enquiries" ON public.enquiries FOR UPDATE TO authenticated USING (true);

-- 8. Testimonials table
CREATE TABLE public.testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  review TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5,
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active testimonials are publicly readable" ON public.testimonials FOR SELECT USING (is_active = true OR (SELECT auth.uid()) IS NOT NULL);
CREATE POLICY "Admin can insert testimonials" ON public.testimonials FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update testimonials" ON public.testimonials FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete testimonials" ON public.testimonials FOR DELETE TO authenticated USING (true);

-- 9. Media library table
CREATE TABLE public.media_library (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  url TEXT NOT NULL,
  filename TEXT,
  alt_text TEXT,
  folder TEXT DEFAULT 'general',
  file_size INTEGER,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can read media" ON public.media_library FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can insert media" ON public.media_library FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin can update media" ON public.media_library FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Admin can delete media" ON public.media_library FOR DELETE TO authenticated USING (true);

-- Seed categories
INSERT INTO public.categories (name, slug, display_order) VALUES
  ('L Shape Sofas', 'l-shape-sofas', 1),
  ('Recliner Sofas', 'recliner-sofas', 2),
  ('Leather Sofas', 'leather-sofas', 3),
  ('Royal Sofas', 'royal-sofas', 4),
  ('BMW Model Sofas', 'bmw-model-sofas', 5),
  ('Brick Model Sofas', 'brick-model-sofas', 6),
  ('Ducati Model Sofas', 'ducati-model-sofas', 7),
  ('Bombay Sofas', 'bombay-sofas', 8),
  ('Q Model Sofas', 'q-model-sofas', 9),
  ('Customised Sofas', 'customised-sofas', 10),
  ('Bed Headboards', 'bed-headboards', 11),
  ('Dining Tables', 'dining-tables', 12),
  ('Sofa Upholstery Services', 'sofa-upholstery-services', 13),
  ('Commercial Upholstery', 'commercial-upholstery', 14),
  ('Fabric & Material Sales', 'fabric-material-sales', 15),
  ('Interior Work', 'interior-work', 16);
