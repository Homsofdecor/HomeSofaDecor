import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { slugify, isValidSlug } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useState } from 'react';
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const AdminCategories = () => {
  const qc = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '', slug: '', description: '', image: '', parent_id: '', display_order: '0',
    meta_title: '', meta_description: '', is_active: true,
  });

  const { data: categories } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('display_order');
      return data || [];
    },
  });

  const { data: productCounts } = useQuery({
    queryKey: ['category-product-counts'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('category_id');
      const counts: Record<string, number> = {};
      data?.forEach(p => { if (p.category_id) counts[p.category_id] = (counts[p.category_id] || 0) + 1; });
      return counts;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!isValidSlug(form.slug)) {
        throw new Error('Slug must be lowercase letters, digits, and single hyphens.');
      }
      // Look up previous slug when editing so we can record a redirect if it changed
      let previousSlug: string | null = null;
      if (editingId) {
        const { data } = await supabase.from('categories').select('slug').eq('id', editingId).single();
        previousSlug = data?.slug ?? null;
      }
      const payload = {
        name: form.name, slug: form.slug, description: form.description || null,
        image: form.image || null, parent_id: form.parent_id || null,
        display_order: Number(form.display_order),
        meta_title: form.meta_title || null, meta_description: form.meta_description || null,
        is_active: form.is_active,
      };
      if (editingId) {
        const { error } = await supabase.from('categories').update(payload).eq('id', editingId);
        if (error) throw error;
        if (previousSlug && previousSlug !== form.slug) {
          await supabase.from('slug_redirects').upsert(
            { entity_type: 'category', old_slug: previousSlug, new_slug: form.slug },
            { onConflict: 'entity_type,old_slug' }
          );
        }
      } else {
        const { error } = await supabase.from('categories').insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); setDialogOpen(false); resetForm(); toast.success('Saved'); },
    onError: (e: Error) => toast.error(e.message || 'Failed to save'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const count = productCounts?.[id] || 0;
      if (count > 0) throw new Error(`Cannot delete: ${count} products assigned`);
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); toast.success('Deleted'); },
    onError: (e: Error) => toast.error(e.message || 'Failed to delete'),
  });

  const reorderMutation = useMutation({
    mutationFn: async (orderedIds: string[]) => {
      await Promise.all(orderedIds.map((id, idx) =>
        supabase.from('categories').update({ display_order: idx }).eq('id', id)
      ));
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); toast.success('Order updated'); },
    onError: () => toast.error('Failed to reorder'),
  });

  const [dragId, setDragId] = useState<string | null>(null);
  const handleDrop = (overId: string) => {
    if (!dragId || !categories || dragId === overId) return;
    const ids = categories.map(c => c.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(overId);
    if (from < 0 || to < 0) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    reorderMutation.mutate(ids);
    setDragId(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ name: '', slug: '', description: '', image: '', parent_id: '', display_order: '0', meta_title: '', meta_description: '', is_active: true });
  };

  const openEdit = (c: any) => {
    setEditingId(c.id);
    setForm({
      name: c.name, slug: c.slug, description: c.description || '', image: c.image || '',
      parent_id: c.parent_id || '', display_order: String(c.display_order || 0),
      meta_title: c.meta_title || '', meta_description: c.meta_description || '', is_active: c.is_active,
    });
    setDialogOpen(true);
  };

  return (
    <>
      <Helmet><title>Manage Categories | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Categories</h1>
        <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Category</Button></DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? 'Edit' : 'Add'} Category</DialogTitle></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
              <div>
                <Label>Name *</Label>
                <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: p.slug || slugify(e.target.value) }))} required />
              </div>
              <div>
                <Label>Slug</Label>
                <Input value={form.slug} onChange={e => setForm(p => ({ ...p, slug: slugify(e.target.value) }))} placeholder="lowercase-hyphens-only" />
                {form.slug && !isValidSlug(form.slug) && (
                  <p className="text-xs text-destructive mt-1">Must be lowercase letters, digits, and single hyphens.</p>
                )}
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} />
              </div>
              <div>
                <Label>Image URL</Label>
                <Input value={form.image} onChange={e => setForm(p => ({ ...p, image: e.target.value }))} placeholder="https://..." />
                {form.image && <OptimizedImage src={form.image} fallback={PLACEHOLDER_IMAGES.category1} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded border" />}
              </div>
              <div>
                <Label>Parent Category</Label>
                <Select value={form.parent_id} onValueChange={v => setForm(p => ({ ...p, parent_id: v === 'none' ? '' : v }))}>
                  <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (top-level)</SelectItem>
                    {categories?.filter(c => c.id !== editingId).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Display Order</Label><Input type="number" value={form.display_order} onChange={e => setForm(p => ({ ...p, display_order: e.target.value }))} /></div>
                <div className="flex items-center gap-2 pt-6"><Switch checked={form.is_active} onCheckedChange={v => setForm(p => ({ ...p, is_active: v }))} /><Label>Active</Label></div>
              </div>
              <div>
                <Label>Meta Title</Label>
                <Input value={form.meta_title} onChange={e => setForm(p => ({ ...p, meta_title: e.target.value }))} />
              </div>
              <div>
                <Label>Meta Description</Label>
                <Textarea value={form.meta_description} onChange={e => setForm(p => ({ ...p, meta_description: e.target.value }))} rows={2} />
              </div>
              <Button type="submit" className="w-full" disabled={saveMutation.isPending}>Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-8"></TableHead><TableHead>Order</TableHead><TableHead>Name</TableHead><TableHead>Parent</TableHead>
              <TableHead>Products</TableHead><TableHead>Active</TableHead><TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories?.map(c => (
              <TableRow key={c.id}
                draggable
                onDragStart={() => setDragId(c.id)}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDrop(c.id)}
                className={dragId === c.id ? 'opacity-50' : ''}>
                <TableCell className="cursor-grab text-muted-foreground"><GripVertical className="h-4 w-4" /></TableCell>
                <TableCell>{c.display_order}</TableCell>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    {c.image && <OptimizedImage src={c.image} fallback={PLACEHOLDER_IMAGES.category1} alt="" className="h-8 w-8 rounded object-cover" />}
                    {c.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{categories.find(p => p.id === c.parent_id)?.name || '-'}</TableCell>
                <TableCell>{productCounts?.[c.id] || 0}</TableCell>
                <TableCell><Switch checked={c.is_active ?? true} disabled /></TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AdminCategories;
