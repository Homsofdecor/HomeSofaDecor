
-- abandoned_carts insert: require email
DROP POLICY IF EXISTS "Anyone can save cart" ON public.abandoned_carts;
CREATE POLICY "Anyone can save cart" ON public.abandoned_carts
  FOR INSERT TO anon, authenticated
  WITH CHECK (email IS NOT NULL AND length(email) > 3);

-- coupon_redemptions: require coupon_id
DROP POLICY IF EXISTS "Service can insert redemptions" ON public.coupon_redemptions;
CREATE POLICY "Service can insert redemptions" ON public.coupon_redemptions
  FOR INSERT TO anon, authenticated
  WITH CHECK (coupon_id IS NOT NULL);

-- enquiries: require name & phone
DROP POLICY IF EXISTS "Anyone can create enquiries" ON public.enquiries;
CREATE POLICY "Anyone can create enquiries" ON public.enquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (name IS NOT NULL AND phone IS NOT NULL AND length(name) > 0);

-- orders: require name + email + items
DROP POLICY IF EXISTS "Anyone can create orders" ON public.orders;
CREATE POLICY "Anyone can create orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (customer_name IS NOT NULL AND customer_email IS NOT NULL AND items IS NOT NULL);

-- product_questions: require name + question
DROP POLICY IF EXISTS "Anyone can ask" ON public.product_questions;
CREATE POLICY "Anyone can ask" ON public.product_questions
  FOR INSERT TO anon, authenticated
  WITH CHECK (customer_name IS NOT NULL AND question IS NOT NULL AND length(question) > 2);

-- product_reviews: require body + rating
DROP POLICY IF EXISTS "Anyone can submit review" ON public.product_reviews;
CREATE POLICY "Anyone can submit review" ON public.product_reviews
  FOR INSERT TO anon, authenticated
  WITH CHECK (customer_name IS NOT NULL AND body IS NOT NULL AND rating BETWEEN 1 AND 5);

-- subscribers: require email
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.subscribers;
CREATE POLICY "Anyone can subscribe" ON public.subscribers
  FOR INSERT TO anon, authenticated
  WITH CHECK (email IS NOT NULL AND email LIKE '%@%');
