
-- 1. Redirect table
CREATE TABLE IF NOT EXISTS public.slug_redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('product','category','blog_post')),
  old_slug text NOT NULL,
  new_slug text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(entity_type, old_slug)
);

GRANT SELECT ON public.slug_redirects TO anon;
GRANT SELECT ON public.slug_redirects TO authenticated;
GRANT ALL ON public.slug_redirects TO service_role;

ALTER TABLE public.slug_redirects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read redirects" ON public.slug_redirects;
CREATE POLICY "Anyone can read redirects"
  ON public.slug_redirects FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage redirects" ON public.slug_redirects;
CREATE POLICY "Admins manage redirects"
  ON public.slug_redirects FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX IF NOT EXISTS slug_redirects_lookup_idx
  ON public.slug_redirects (entity_type, old_slug);

-- 2. Slugify function
CREATE OR REPLACE FUNCTION public.slugify(input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT trim(both '-' from regexp_replace(
    regexp_replace(lower(coalesce(input,'')), '[^a-z0-9]+', '-', 'g'),
    '-+', '-', 'g'
  ));
$$;

-- 3. Normalize product slugs and record redirects
DO $$
DECLARE
  rec RECORD;
  base_slug text;
  final_slug text;
  suffix int;
BEGIN
  FOR rec IN SELECT id, name, slug FROM public.products ORDER BY created_at LOOP
    base_slug := public.slugify(rec.name);
    IF base_slug = '' THEN
      base_slug := 'product-' || substr(rec.id::text, 1, 8);
    END IF;
    final_slug := base_slug;
    suffix := 1;
    WHILE EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.slug = final_slug AND p.id <> rec.id
    ) LOOP
      suffix := suffix + 1;
      final_slug := base_slug || '-' || suffix::text;
    END LOOP;

    IF rec.slug IS DISTINCT FROM final_slug THEN
      IF rec.slug IS NOT NULL AND length(trim(rec.slug)) > 0 THEN
        INSERT INTO public.slug_redirects (entity_type, old_slug, new_slug)
        VALUES ('product', rec.slug, final_slug)
        ON CONFLICT (entity_type, old_slug) DO UPDATE SET new_slug = EXCLUDED.new_slug;
      END IF;

      UPDATE public.products
      SET slug = final_slug, updated_at = now()
      WHERE id = rec.id;
    END IF;
  END LOOP;
END $$;

-- 4. Normalize category slugs and record redirects
DO $$
DECLARE
  rec RECORD;
  base_slug text;
  final_slug text;
  suffix int;
BEGIN
  FOR rec IN SELECT id, name, slug FROM public.categories LOOP
    base_slug := public.slugify(rec.name);
    IF base_slug = '' THEN
      base_slug := 'category-' || substr(rec.id::text, 1, 8);
    END IF;
    final_slug := base_slug;
    suffix := 1;
    WHILE EXISTS (
      SELECT 1 FROM public.categories c
      WHERE c.slug = final_slug AND c.id <> rec.id
    ) LOOP
      suffix := suffix + 1;
      final_slug := base_slug || '-' || suffix::text;
    END LOOP;

    IF rec.slug IS DISTINCT FROM final_slug THEN
      IF rec.slug IS NOT NULL AND length(trim(rec.slug)) > 0 THEN
        INSERT INTO public.slug_redirects (entity_type, old_slug, new_slug)
        VALUES ('category', rec.slug, final_slug)
        ON CONFLICT (entity_type, old_slug) DO UPDATE SET new_slug = EXCLUDED.new_slug;
      END IF;

      UPDATE public.categories
      SET slug = final_slug
      WHERE id = rec.id;
    END IF;
  END LOOP;
END $$;

-- 5. Enforce slug format going forward
ALTER TABLE public.products
  DROP CONSTRAINT IF EXISTS products_slug_format_chk;
ALTER TABLE public.products
  ADD CONSTRAINT products_slug_format_chk
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE public.categories
  DROP CONSTRAINT IF EXISTS categories_slug_format_chk;
ALTER TABLE public.categories
  ADD CONSTRAINT categories_slug_format_chk
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
