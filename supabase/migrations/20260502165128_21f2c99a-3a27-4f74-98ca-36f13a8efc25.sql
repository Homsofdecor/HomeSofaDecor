
CREATE TABLE IF NOT EXISTS public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  name text NOT NULL,
  subject text NOT NULL,
  body_html text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages email templates" ON public.email_templates FOR ALL TO authenticated
  USING (is_admin()) WITH CHECK (is_admin());
CREATE TRIGGER trg_email_templates_updated BEFORE UPDATE ON public.email_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.email_templates (key, name, subject, body_html) VALUES
  ('order_confirmation', 'Order Confirmation', 'Your HOMSOFADECOR order {{order_number}} is confirmed', '<p>Hi {{customer_name}},</p><p>Thanks for your order <strong>{{order_number}}</strong>. Total: ₹{{total}}.</p><p>We''ll update you when it ships.</p><p>— HOMSOFADECOR</p>'),
  ('order_shipped', 'Order Shipped', 'Your order {{order_number}} has shipped', '<p>Hi {{customer_name}},</p><p>Your order <strong>{{order_number}}</strong> has shipped via {{courier}} (Tracking: {{tracking_number}}).</p>'),
  ('abandoned_cart', 'Abandoned Cart Reminder', 'You left items in your cart at HOMSOFADECOR', '<p>Hi {{customer_name}},</p><p>You left {{item_count}} item(s) worth ₹{{subtotal}} in your cart. Complete your purchase here: <a href="{{recovery_url}}">{{recovery_url}}</a></p>')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS scheduled_publish_at timestamptz;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_blocked boolean NOT NULL DEFAULT false;
