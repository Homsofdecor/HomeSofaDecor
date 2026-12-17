import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Save, Building, Share2, Search, Truck, Home, LucideIcon, Image as ImageIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

type FieldDef = { key: string; label: string; default?: string; multiline?: boolean };
type SectionDef = { icon: LucideIcon; fields: FieldDef[] };

const SETTINGS_SCHEMA: Record<string, SectionDef> = {
  'Business Info': {
    icon: Building,
    fields: [
      { key: 'business_name', label: 'Business Name', default: 'HOMSOFADECOR' },
      { key: 'tagline', label: 'Tagline' },
      { key: 'phone1', label: 'Phone 1' },
      { key: 'phone2', label: 'Phone 2' },
      { key: 'email', label: 'Email' },
      { key: 'address', label: 'Address', multiline: true },
      { key: 'google_maps_url', label: 'Google Maps Embed URL' },
      { key: 'whatsapp_number', label: 'WhatsApp Number' },
    ],
  },
  'Social Links': {
    icon: Share2,
    fields: [
      { key: 'social_facebook', label: 'Facebook URL' },
      { key: 'social_instagram', label: 'Instagram URL' },
      { key: 'social_youtube', label: 'YouTube URL' },
      { key: 'social_pinterest', label: 'Pinterest URL' },
      { key: 'social_linkedin', label: 'LinkedIn URL' },
      { key: 'social_twitter', label: 'Twitter/X URL' },
    ],
  },
  'SEO Defaults': {
    icon: Search,
    fields: [
      { key: 'seo_title_suffix', label: 'Meta Title Suffix', default: '| HOMSOFADECOR Bengaluru' },
      { key: 'seo_default_description', label: 'Default Meta Description', multiline: true },
      { key: 'google_site_verification', label: 'Google Site Verification Code' },
      { key: 'ga_measurement_id', label: 'Google Analytics Measurement ID' },
    ],
  },
  Shipping: {
    icon: Truck,
    fields: [
      { key: 'free_shipping_pincode_prefix', label: 'Free Shipping Pincode Prefix', default: '560' },
      { key: 'default_shipping_cost', label: 'Default Shipping Cost (₹)', default: '500' },
      { key: 'free_shipping_threshold', label: 'Free Shipping Threshold (₹)', default: '25000' },
    ],
  },
  'Homepage Content': {
    icon: Home,
    fields: [
      { key: 'hero_1_heading', label: 'Hero Slide 1 Heading' },
      { key: 'hero_1_subheading', label: 'Hero Slide 1 Subheading' },
      { key: 'hero_1_cta_text', label: 'Hero Slide 1 CTA Text' },
      { key: 'hero_1_cta_link', label: 'Hero Slide 1 CTA Link' },
      { key: 'hero_1_bg_image', label: 'Hero Slide 1 Background Image' },
      { key: 'hero_2_heading', label: 'Hero Slide 2 Heading' },
      { key: 'hero_2_subheading', label: 'Hero Slide 2 Subheading' },
      { key: 'hero_2_cta_text', label: 'Hero Slide 2 CTA Text' },
      { key: 'hero_2_cta_link', label: 'Hero Slide 2 CTA Link' },
      { key: 'hero_2_bg_image', label: 'Hero Slide 2 Background Image' },
      { key: 'hero_3_heading', label: 'Hero Slide 3 Heading' },
      { key: 'hero_3_subheading', label: 'Hero Slide 3 Subheading' },
      { key: 'hero_3_cta_text', label: 'Hero Slide 3 CTA Text' },
      { key: 'hero_3_cta_link', label: 'Hero Slide 3 CTA Link' },
      { key: 'hero_3_bg_image', label: 'Hero Slide 3 Background Image' },
      { key: 'trust_years', label: 'Trust Bar: Years', default: '8' },
      { key: 'trust_customers', label: 'Trust Bar: Customers', default: '5000' },
      { key: 'trust_designs', label: 'Trust Bar: Designs', default: '500' },
      { key: 'trust_craftsmen', label: 'Trust Bar: Craftsmen', default: '50' },
    ],
  },
};

const AdminSettings = () => {
  const qc = useQueryClient();
  const [values, setValues] = useState<Record<string, string>>({});
  const [pickerFor, setPickerFor] = useState<string | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: async () => {
      const { data } = await supabase.from('site_settings').select('*');
      return data || [];
    },
  });

  const { data: media } = useQuery({
    queryKey: ['media-picker'],
    queryFn: async () => {
      const { data } = await supabase.from('media_library').select('*').order('uploaded_at', { ascending: false }).limit(60);
      return data || [];
    },
    enabled: !!pickerFor,
  });

  useEffect(() => {
    if (settings) {
      const map: Record<string, string> = {};
      settings.forEach(s => { map[s.key] = s.value || ''; });
      Object.values(SETTINGS_SCHEMA).forEach(section => {
        section.fields.forEach(f => { if (!map[f.key] && f.default) map[f.key] = f.default; });
      });
      setValues(map);
    }
  }, [settings]);

  const saveSection = useMutation({
    mutationFn: async (sectionName: string) => {
      const fields = SETTINGS_SCHEMA[sectionName].fields;
      const rows = fields.map(f => ({ key: f.key, value: values[f.key] || '' }));
      const { error } = await supabase.from('site_settings').upsert(rows, { onConflict: 'key' });
      if (error) throw error;
      return sectionName;
    },
    onSuccess: (name) => { qc.invalidateQueries({ queryKey: ['admin-settings'] }); qc.invalidateQueries({ queryKey: ['site-settings-public'] }); toast.success(`${name} saved`); },
    onError: () => toast.error('Failed to save'),
  });

  const isImageField = (key: string) => key.includes('_bg_image') || key.includes('image');

  return (
    <>
      <Helmet><title>Site Settings | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Site Settings</h1>
      </div>
      <div className="space-y-6">
        {Object.entries(SETTINGS_SCHEMA).map(([sectionName, section]) => {
          const Icon = section.icon;
          return (
            <Card key={sectionName}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg"><Icon className="h-5 w-5" /> {sectionName}</CardTitle>
                <Button size="sm" onClick={() => saveSection.mutate(sectionName)} disabled={saveSection.isPending}>
                  <Save className="mr-2 h-3 w-3" /> Save Section
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {section.fields.map(f => (
                    <div key={f.key} className={f.multiline ? 'md:col-span-2' : ''}>
                      <Label htmlFor={f.key} className="text-sm">{f.label}</Label>
                      {f.multiline ? (
                        <Textarea id={f.key} value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} rows={3} className="mt-1" />
                      ) : isImageField(f.key) ? (
                        <div className="flex gap-2 mt-1">
                          <Input id={f.key} value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} placeholder="https://..." />
                          <Button type="button" variant="outline" size="icon" onClick={() => setPickerFor(f.key)}><ImageIcon className="h-4 w-4" /></Button>
                        </div>
                      ) : (
                        <Input id={f.key} value={values[f.key] || ''} onChange={e => setValues(v => ({ ...v, [f.key]: e.target.value }))} className="mt-1" />
                      )}
                      {isImageField(f.key) && values[f.key] && (
                        <OptimizedImage src={values[f.key]} fallback={PLACEHOLDER_IMAGES.productDefault} alt="" className="mt-2 h-16 rounded border object-cover" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={!!pickerFor} onOpenChange={o => !o && setPickerFor(null)}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Select an image</DialogTitle></DialogHeader>
          {(!media || media.length === 0) ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No images yet. Upload via Media Library.</p>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {media.map(m => (
                <button key={m.id} type="button" className="border rounded overflow-hidden hover:ring-2 hover:ring-primary"
                  onClick={() => { if (pickerFor) setValues(v => ({ ...v, [pickerFor]: m.url })); setPickerFor(null); }}>
                  <OptimizedImage src={m.url} fallback={PLACEHOLDER_IMAGES.productDefault} alt={m.alt_text || ''} className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminSettings;
