
-- Loyalty Points Ledger
CREATE TABLE public.loyalty_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_id uuid,
  points integer NOT NULL,
  reason text NOT NULL DEFAULT 'order_earned',
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_loyalty_user ON public.loyalty_points(user_id, created_at DESC);
ALTER TABLE public.loyalty_points ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own points" ON public.loyalty_points FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admin manage points" ON public.loyalty_points FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Referrals
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id uuid NOT NULL,
  referee_email text,
  referee_user_id uuid,
  code text NOT NULL,
  reward_points integer NOT NULL DEFAULT 500,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
CREATE UNIQUE INDEX idx_referral_code ON public.referrals(code);
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own referrals" ON public.referrals FOR SELECT USING (auth.uid() = referrer_user_id OR auth.uid() = referee_user_id OR is_admin());
CREATE POLICY "Users create referrals" ON public.referrals FOR INSERT WITH CHECK (auth.uid() = referrer_user_id);
CREATE POLICY "Admin updates referrals" ON public.referrals FOR UPDATE USING (is_admin());
CREATE POLICY "Admin delete referrals" ON public.referrals FOR DELETE USING (is_admin());

-- Product Q&A
CREATE TABLE public.product_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  user_id uuid,
  customer_name text NOT NULL,
  question text NOT NULL,
  answer text,
  answered_at timestamptz,
  is_approved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_pq_product ON public.product_questions(product_id, created_at DESC);
ALTER TABLE public.product_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approved questions public" ON public.product_questions FOR SELECT USING (is_approved = true OR is_admin());
CREATE POLICY "Anyone can ask" ON public.product_questions FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin updates questions" ON public.product_questions FOR UPDATE USING (is_admin());
CREATE POLICY "Admin deletes questions" ON public.product_questions FOR DELETE USING (is_admin());
CREATE TRIGGER pq_updated_at BEFORE UPDATE ON public.product_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Order Status History
CREATE TABLE public.order_status_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  status text NOT NULL,
  note text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_osh_order ON public.order_status_history(order_id, created_at DESC);
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner views own history" ON public.order_status_history FOR SELECT
  USING (
    is_admin()
    OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = auth.uid())
  );
CREATE POLICY "Admin writes history" ON public.order_status_history FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "Admin deletes history" ON public.order_status_history FOR DELETE USING (is_admin());

-- Auto-log order status changes
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.order_status_history (order_id, status, note) VALUES (NEW.id, NEW.status, 'Order placed');
  ELSIF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.order_status_history (order_id, status, note) VALUES (NEW.id, NEW.status, NULL);
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_order_status_history
AFTER INSERT OR UPDATE OF status ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.log_order_status_change();

-- Loyalty balance function
CREATE OR REPLACE FUNCTION public.get_loyalty_balance(_user_id uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(SUM(points), 0)::int FROM public.loyalty_points
  WHERE user_id = _user_id AND (expires_at IS NULL OR expires_at > now());
$$;
