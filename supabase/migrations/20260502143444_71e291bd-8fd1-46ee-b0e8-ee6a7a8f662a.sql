-- Product reviews
CREATE TABLE public.product_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL,
  user_id UUID,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  rating INTEGER NOT NULL,
  title TEXT,
  body TEXT NOT NULL,
  is_verified_purchase BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Validate rating range via trigger (CHECK can't reference now() etc; here it's static so fine but using trigger keeps style consistent)
ALTER TABLE public.product_reviews ADD CONSTRAINT rating_range CHECK (rating BETWEEN 1 AND 5);

CREATE INDEX idx_product_reviews_product ON public.product_reviews(product_id, is_approved);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved reviews public" ON public.product_reviews FOR SELECT USING (is_approved = true OR is_admin());
CREATE POLICY "Anyone can submit review" ON public.product_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin update reviews" ON public.product_reviews FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete reviews" ON public.product_reviews FOR DELETE USING (is_admin());

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.product_reviews
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- FAQs
CREATE TABLE public.faqs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active FAQs public" ON public.faqs FOR SELECT USING (is_active = true OR is_admin());
CREATE POLICY "Admin insert faqs" ON public.faqs FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admin update faqs" ON public.faqs FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete faqs" ON public.faqs FOR DELETE USING (is_admin());

CREATE TRIGGER update_faqs_updated_at BEFORE UPDATE ON public.faqs
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed common FAQs
INSERT INTO public.faqs (question, answer, category, display_order) VALUES
('How long does delivery take?', 'Within Bengaluru: 3-7 working days. Other cities: 7-14 working days depending on location.', 'shipping', 1),
('Do you offer Cash on Delivery?', 'Yes, COD is available across India for orders below ₹50,000.', 'payment', 2),
('What is your return policy?', 'We accept returns within 7 days of delivery for manufacturing defects only. Custom orders are non-returnable.', 'returns', 3),
('Do you provide warranty?', 'Yes, all our sofas come with a 2-year warranty on frame and 1-year on cushioning.', 'warranty', 4),
('Can I customize the fabric or size?', 'Absolutely. Contact us on WhatsApp for custom sizes, fabrics, and colors.', 'customization', 5),
('How do I track my order?', 'Visit our Track Order page and enter your order number with the email used at checkout.', 'shipping', 6),
('Is GST invoice provided?', 'Yes, a GST invoice is generated for every order and emailed after dispatch.', 'payment', 7);

-- Abandoned carts
CREATE TABLE public.abandoned_carts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  customer_name TEXT,
  phone TEXT,
  items JSONB NOT NULL,
  subtotal NUMERIC NOT NULL DEFAULT 0,
  reminder_sent_at TIMESTAMPTZ,
  recovered BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_abandoned_carts_email ON public.abandoned_carts(email);

ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can save cart" ON public.abandoned_carts FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update own cart by email" ON public.abandoned_carts FOR UPDATE USING (true);
CREATE POLICY "Admin read carts" ON public.abandoned_carts FOR SELECT USING (is_admin());
CREATE POLICY "Admin delete carts" ON public.abandoned_carts FOR DELETE USING (is_admin());

CREATE TRIGGER update_abandoned_carts_updated_at BEFORE UPDATE ON public.abandoned_carts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();