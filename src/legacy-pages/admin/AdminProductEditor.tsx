import { Helmet } from '@/lib/helmet-compat';
import { useParams, useNavigate } from '@/lib/router-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react';
import { ArrowLeft, Save, Trash2, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { slugify, isValidSlug } from '@/lib/utils';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const ReactQuill = lazy(() => import('react-quill-new'));

const MATERIALS = ['Leather', 'Fabric', 'Velvet', 'Leatherette', 'Wood', 'Mixed'];
const SEATING = ['1', '2', '3', '4', '5', '6', '7+', 'L-Shape'];
const WARRANTIES = ['No Warranty', '1 Year', '2 Years', '3 Years', '5 Years'];

const quillModules = {
  toolbar: [
    [{ header: [2, 3, 4, false] }],
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'blockquote', 'code-block'],
  ],
};

const defaultForm = {
  name: '', slug: '', short_description: '', description: '', category_id: '', subcategory: '',
  price: '', sale_price: '', sku: '', stock_status: 'in_stock', stock_quantity: '0',
  thumbnail: '', images: [] as string[],
  material: '', dimensions: '', color: '', seating_capacity: '', weight: '', warranty: '',
  meta_title: '', meta_description: '', meta_keywords: '',
  is_featured: false, is_active: true,
};

const AdminProductEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const isEditing = !!id;
  const [form, setForm] = useState(defaultForm);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const { data: product } = useQuery({
    queryKey: ['admin-product', id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await supabase.from('products').select('*').eq('id', id).single();
      return data;
    },
    enabled: !!id,
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('display_order');
      return data || [];
    },
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name, slug: product.slug, short_description: product.short_description || '',
        description: product.description || '', category_id: product.category_id || '', subcategory: product.subcategory || '',
        price: String(product.price), sale_price: product.sale_price ? String(product.sale_price) : '',
        sku: product.sku || '', stock_status: product.stock_status, stock_quantity: String(product.stock_quantity || 0),
        thumbnail: product.thumbnail || '', images: product.images || [],
        material: product.material || '', dimensions: product.dimensions || '', color: product.color || '',
        seating_capacity: product.seating_capacity || '', weight: product.weight || '', warranty: product.warranty || '',
        meta_title: product.meta_title || '', meta_description: product.meta_description || '', meta_keywords: product.meta_keywords || '',
        is_featured: product.is_featured ?? false, is_active: product.is_active ?? true,
      });
    }
  }, [product]);

  const set = (field: string, value: any) => setForm(f => ({ ...f, [field]: value }));

  const uploadFile = async (file: File): Promise<string> => {
    const ext = file.name.split('.').pop();
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('product-images').upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from('product-images').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      set('thumbnail', url);
      toast.success('Thumbnail uploaded');
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadFile));
      setForm(f => ({ ...f, images: [...f.images, ...urls] }));
      toast.success(`${urls.length} image(s) uploaded`);
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  };

  const removeGalleryImage = (idx: number) => setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (form.sale_price && Number(form.sale_price) >= Number(form.price)) {
        throw new Error('Sale price must be less than regular price');
      }
      if (!isValidSlug(form.slug)) {
        throw new Error('Slug must be lowercase letters, digits, and single hyphens (e.g. "my-product-name").');
      }
      // Auto-record redirect if slug changed while editing
      const previousSlug = product?.slug;
      const payload = {
        name: form.name, slug: form.slug, short_description: form.short_description, description: form.description,
        category_id: form.category_id || null, subcategory: form.subcategory || null,
        price: Number(form.price), sale_price: form.sale_price ? Number(form.sale_price) : null,
        sku: form.sku || null, stock_status: form.stock_status, stock_quantity: Number(form.stock_quantity),
        thumbnail: form.thumbnail || null, images: form.images.length > 0 ? form.images : null,
        material: form.material || null, dimensions: form.dimensions || null, color: form.color || null,
        seating_capacity: form.seating_capacity || null, weight: form.weight || null, warranty: form.warranty || null,
        meta_title: form.meta_title || null, meta_description: form.meta_description || null, meta_keywords: form.meta_keywords || null,
        is_featured: form.is_featured, is_active: form.is_active,
      };
      if (isEditing) {
        const { error } = await supabase.from('products').update(payload).eq('id', id);
        if (error) throw error;
        if (previousSlug && previousSlug !== form.slug) {
          await supabase.from('slug_redirects').upsert(
            { entity_type: 'product', old_slug: previousSlug, new_slug: form.slug },
            { onConflict: 'entity_type,old_slug' }
          );
        }
      } else {
        const { error } = await supabase.from('products').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success(isEditing ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    },
    onError: (err: Error) => toast.error(err.message || 'Failed to save'),
  });

  const serpTitle = (form.meta_title || form.name).slice(0, 60);
  const serpDesc = (form.meta_description || form.short_description || '').slice(0, 160);

  return (
    <>
      <Helmet><title>{isEditing ? 'Edit Product' : 'Add Product'} | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/products')}><ArrowLeft className="h-5 w-5" /></Button>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-bold text-foreground">{isEditing ? 'Edit Product' : 'Add New Product'}</h1>
          {isEditing && product && <p className="text-xs text-muted-foreground">Last updated: {format(new Date(product.updated_at), 'dd MMM yyyy, HH:mm')}</p>}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2"><Label className="text-sm">Featured</Label><Switch checked={form.is_featured} onCheckedChange={v => set('is_featured', v)} /></div>
          <div className="flex items-center gap-2"><Label className="text-sm">Active</Label><Switch checked={form.is_active} onCheckedChange={v => set('is_active', v)} /></div>
        </div>
        <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending || !form.name || !form.slug || !form.price}>
          <Save className="mr-2 h-4 w-4" /> {saveMutation.isPending ? 'Saving...' : 'Save Product'}
        </Button>
      </div>

      <Tabs defaultValue="general">
        <TabsList className="mb-6">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="pricing">Pricing & Stock</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
          <TabsTrigger value="specs">Specifications</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card><CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Product Name *</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: f.slug || slugify(e.target.value) }))} required />
              </div>
              <div>
                <Label>Slug *</Label>
                <Input value={form.slug} onChange={e => set('slug', slugify(e.target.value))} placeholder="lowercase-hyphens-only" />
                {form.slug && !isValidSlug(form.slug) && (
                  <p className="text-xs text-destructive mt-1">Must be lowercase letters, digits, and single hyphens.</p>
                )}
              </div>
            </div>
            <div>
              <Label>Short Description <span className="text-muted-foreground">({form.short_description.length}/200)</span></Label>
              <Textarea value={form.short_description} onChange={e => set('short_description', e.target.value.slice(0, 200))} maxLength={200} rows={2} />
            </div>
            <div>
              <Label>Full Description</Label>
              <Suspense fallback={<div className="h-48 bg-muted rounded animate-pulse" />}>
                <ReactQuill theme="snow" value={form.description} onChange={v => set('description', v)} modules={quillModules} className="bg-background" />
              </Suspense>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Category</Label>
                <Select value={form.category_id} onValueChange={v => set('category_id', v)}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>{categories?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Subcategory</Label>
                <Input value={form.subcategory} onChange={e => set('subcategory', e.target.value)} placeholder="Optional" />
              </div>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card><CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Regular Price (₹) *</Label>
                <Input type="number" value={form.price} onChange={e => set('price', e.target.value)} required />
              </div>
              <div>
                <Label>Sale Price (₹)</Label>
                <Input type="number" value={form.sale_price} onChange={e => set('sale_price', e.target.value)} />
                {form.sale_price && Number(form.sale_price) >= Number(form.price) && (
                  <p className="text-xs text-destructive mt-1">Must be less than regular price</p>
                )}
              </div>
              <div>
                <Label>SKU</Label>
                <Input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="e.g. HSD-SOFA-001" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Stock Status</Label>
                <Select value={form.stock_status} onValueChange={v => set('stock_status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="in_stock">In Stock</SelectItem>
                    <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                    <SelectItem value="on_backorder">On Backorder</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Stock Quantity</Label>
                <Input type="number" value={form.stock_quantity} onChange={e => set('stock_quantity', e.target.value)} />
              </div>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="images">
          <Card><CardContent className="pt-6 space-y-6">
            {/* Thumbnail */}
            <div>
              <Label className="mb-2 block">Thumbnail Image</Label>
              <div className="flex items-start gap-4">
                {form.thumbnail && <OptimizedImage src={form.thumbnail} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Thumbnail" className="h-24 w-24 object-cover rounded border" />}
                <div className="space-y-2">
                  <Input value={form.thumbnail} onChange={e => set('thumbnail', e.target.value)} placeholder="Image URL" />
                  <input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={handleThumbnailUpload} />
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploading}>
                    <Upload className="mr-2 h-4 w-4" /> {uploading ? 'Uploading...' : 'Upload'}
                  </Button>
                </div>
              </div>
            </div>

            {/* Gallery */}
            <div>
              <Label className="mb-2 block">Gallery Images</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-3">
                {form.images.map((url, i) => (
                  <div key={i} className="relative group">
                    <OptimizedImage src={url} fallback={PLACEHOLDER_IMAGES.productDefault} alt={`Gallery ${i + 1}`} className="h-24 w-full object-cover rounded border" />
                    <button onClick={() => removeGalleryImage(i)} className="absolute top-1 right-1 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              <input type="file" accept="image/*" multiple ref={galleryInputRef} className="hidden" onChange={handleGalleryUpload} />
              <Button variant="outline" size="sm" onClick={() => galleryInputRef.current?.click()} disabled={uploading}>
                <Upload className="mr-2 h-4 w-4" /> {uploading ? 'Uploading...' : 'Add Images'}
              </Button>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="specs">
          <Card><CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Material</Label>
                <Select value={form.material} onValueChange={v => set('material', v)}>
                  <SelectTrigger><SelectValue placeholder="Select material" /></SelectTrigger>
                  <SelectContent>{MATERIALS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Dimensions (L × W × H in inches)</Label>
                <Input value={form.dimensions} onChange={e => set('dimensions', e.target.value)} placeholder="e.g. 72 x 36 x 32" />
              </div>
              <div>
                <Label>Color</Label>
                <Input value={form.color} onChange={e => set('color', e.target.value)} />
              </div>
              <div>
                <Label>Seating Capacity</Label>
                <Select value={form.seating_capacity} onValueChange={v => set('seating_capacity', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{SEATING.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Weight (kg)</Label>
                <Input value={form.weight} onChange={e => set('weight', e.target.value)} />
              </div>
              <div>
                <Label>Warranty</Label>
                <Select value={form.warranty} onValueChange={v => set('warranty', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{WARRANTIES.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card><CardContent className="pt-6 space-y-4">
            <div>
              <Label>Meta Title <span className={`text-xs ${form.meta_title.length > 60 ? 'text-destructive' : 'text-muted-foreground'}`}>({form.meta_title.length}/60)</span></Label>
              <Input value={form.meta_title} onChange={e => set('meta_title', e.target.value)} placeholder={form.name} />
            </div>
            <div>
              <Label>Meta Description <span className={`text-xs ${form.meta_description.length > 160 ? 'text-destructive' : 'text-muted-foreground'}`}>({form.meta_description.length}/160)</span></Label>
              <Textarea value={form.meta_description} onChange={e => set('meta_description', e.target.value)} rows={3} />
            </div>
            <div>
              <Label>Meta Keywords (comma-separated)</Label>
              <Input value={form.meta_keywords} onChange={e => set('meta_keywords', e.target.value)} />
            </div>

            {/* SERP Preview */}
            <div className="mt-6">
              <Label className="mb-2 block">Google Search Preview</Label>
              <div className="p-4 border rounded-lg bg-background max-w-xl">
                <p className="text-blue-700 text-lg leading-tight truncate">{serpTitle || 'Page Title'}</p>
                <p className="text-green-700 text-sm truncate">homsofadecor.com/products/{form.slug || 'product-slug'}</p>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{serpDesc || 'Add a meta description for this product...'}</p>
              </div>
            </div>
          </CardContent></Card>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default AdminProductEditor;
