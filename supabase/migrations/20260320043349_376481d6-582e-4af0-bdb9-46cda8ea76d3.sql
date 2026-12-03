INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true);

CREATE POLICY "Anyone can view media" ON storage.objects FOR SELECT TO public USING (bucket_id = 'media');
CREATE POLICY "Authenticated users can upload media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media');
CREATE POLICY "Authenticated users can update media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'media');
CREATE POLICY "Authenticated users can delete media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media');

CREATE POLICY "Admin can delete enquiries" ON public.enquiries FOR DELETE TO authenticated USING (true);

CREATE POLICY "Public can read site settings" ON public.site_settings FOR SELECT TO public USING (true);

CREATE POLICY "Public can read active scripts" ON public.custom_scripts FOR SELECT TO public USING (is_active = true);