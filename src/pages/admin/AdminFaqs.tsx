import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const empty = { id: '', question: '', answer: '', category: 'general', display_order: 0, is_active: true };

const AdminFaqs = () => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>(empty);

  const { data: faqs } = useQuery({
    queryKey: ['admin-faqs'],
    queryFn: async () => {
      const { data } = await supabase.from('faqs').select('*').order('display_order');
      return data || [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (form.id) {
        const { id, ...patch } = form;
        const { error } = await supabase.from('faqs').update(patch).eq('id', id);
        if (error) throw error;
      } else {
        const { id, ...insert } = form;
        const { error } = await supabase.from('faqs').insert(insert);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-faqs'] }); qc.invalidateQueries({ queryKey: ['faqs'] }); setOpen(false); setForm(empty); toast.success('Saved'); },
    onError: () => toast.error('Save failed'),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('faqs').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-faqs'] }); toast.success('Deleted'); },
  });

  return (
    <div>
      <Helmet><title>FAQs | Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">FAQs</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setForm(empty)} className="bg-secondary text-secondary-foreground hover:bg-secondary/90"><Plus className="h-4 w-4 mr-1" />Add FAQ</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>{form.id ? 'Edit FAQ' : 'New FAQ'}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Question</Label><Input value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} /></div>
              <div><Label>Answer</Label><Textarea value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} rows={5} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Category</Label><Input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="shipping, payment, returns..." /></div>
                <div><Label>Display Order</Label><Input type="number" value={form.display_order} onChange={e => setForm({ ...form, display_order: Number(e.target.value) })} /></div>
              </div>
              <div className="flex items-center gap-2"><Switch checked={form.is_active} onCheckedChange={v => setForm({ ...form, is_active: v })} /><Label>Active</Label></div>
              <Button onClick={() => save.mutate()} className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-2">
        {faqs?.map(f => (
          <div key={f.id} className="border border-border rounded-lg p-4 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground uppercase">{f.category} · order {f.display_order} {!f.is_active && '· Inactive'}</p>
              <p className="font-semibold text-foreground">{f.question}</p>
              <p className="text-sm text-muted-foreground line-clamp-2">{f.answer}</p>
            </div>
            <div className="flex gap-1">
              <Button size="icon" variant="ghost" onClick={() => { setForm(f); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
              <Button size="icon" variant="ghost" className="text-destructive" onClick={() => { if (confirm('Delete?')) del.mutate(f.id); }}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminFaqs;
