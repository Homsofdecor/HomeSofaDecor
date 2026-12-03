CREATE TABLE public.subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe" ON public.subscribers FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Admin can read subscribers" ON public.subscribers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can delete subscribers" ON public.subscribers FOR DELETE TO authenticated USING (true);