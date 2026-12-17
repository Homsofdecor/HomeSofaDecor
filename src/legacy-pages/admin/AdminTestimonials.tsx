import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';

const StarRating = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map(i => (
      <button key={i} type="button" onClick={() => onChange(i)} className="focus:outline-hidden">
        <Star className={`h-6 w-6 ${i <= value ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
      </button>
    ))}
  </div>
);

const AdminTestimonials = () => {
  const qc = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ customer_name: '', review: '', rating: 5, is_featured: false, is_active: true });

  const { data: testimonials } = useQuery({
    queryKey: ['admin-testimonials'],
    queryFn: async () => {
      const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingId) {
        const { error } = await supabase.from('testimonials').update(form).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('testimonials').insert(form);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-testimonials'] }); setDialogOpen(false); resetForm(); toast.success('Saved'); },
    onError: () => toast.error('Failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('testimonials').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-testimonials'] }); toast.success('Deleted'); },
  });

  const toggleField = useMutation({
    mutationFn: async ({ id, field, value }: { id: string; field: string; value: boolean }) => {
      const { error } = await supabase.from('testimonials').update({ [field]: value } as never).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-testimonials'] }),
  });

  const resetForm = () => { setEditingId(null); setForm({ customer_name: '', review: '', rating: 5, is_featured: false, is_active: true }); };
  const openEdit = (t: any) => { setEditingId(t.id); setForm({ customer_name: t.customer_name, review: t.review, rating: t.rating, is_featured: t.is_featured, is_active: t.is_active }); setDialogOpen(true); };

  return (
    <>
      <Helmet><title>Testimonials | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Testimonials</h1>
        <Dialog open={dialogOpen} onOpenChange={o => { setDialogOpen(o); if (!o) resetForm(); }}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingId ? 'Edit' : 'Add'} Testimonial</DialogTitle></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); saveMutation.mutate(); }} className="space-y-4">
              <Input placeholder="Customer Name *" value={form.customer_name} onChange={e => setForm(p => ({ ...p, customer_name: e.target.value }))} required />
              <Textarea placeholder="Review *" value={form.review} onChange={e => setForm(p => ({ ...p, review: e.target.value }))} required rows={4} />
              <div><label className="text-sm font-medium mb-2 block">Rating</label><StarRating value={form.rating} onChange={r => setForm(p => ({ ...p, rating: r }))} /></div>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm"><Switch checked={form.is_featured} onCheckedChange={v => setForm(p => ({ ...p, is_featured: v }))} /> Featured</label>
                <label className="flex items-center gap-2 text-sm"><Switch checked={form.is_active} onCheckedChange={v => setForm(p => ({ ...p, is_active: v }))} /> Active</label>
              </div>
              <Button type="submit" className="w-full" disabled={saveMutation.isPending}>Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Review</TableHead><TableHead>Rating</TableHead><TableHead>Featured</TableHead><TableHead>Active</TableHead><TableHead className="w-24">Actions</TableHead></TableRow></TableHeader>
          <TableBody>
            {testimonials?.map(t => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.customer_name}</TableCell>
                <TableCell className="max-w-xs truncate">{t.review}</TableCell>
                <TableCell><div className="flex">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />)}</div></TableCell>
                <TableCell><Switch checked={!!t.is_featured} onCheckedChange={v => toggleField.mutate({ id: t.id, field: 'is_featured', value: v })} /></TableCell>
                <TableCell><Switch checked={!!t.is_active} onCheckedChange={v => toggleField.mutate({ id: t.id, field: 'is_active', value: v })} /></TableCell>
                <TableCell><div className="flex gap-1"><Button variant="ghost" size="icon" onClick={() => openEdit(t)}><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(t.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AdminTestimonials;
