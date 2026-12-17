import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';

const AdminEmailTemplates = () => {
  const qc = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, any>>({});

  const { data: templates } = useQuery({
    queryKey: ['admin-email-templates'],
    queryFn: async () => {
      const { data } = await supabase.from('email_templates').select('*').order('name');
      return data || [];
    },
  });

  useEffect(() => {
    if (templates) {
      const map: Record<string, any> = {};
      templates.forEach(t => { map[t.id] = { subject: t.subject, body_html: t.body_html, is_active: t.is_active }; });
      setDrafts(map);
    }
  }, [templates]);

  const save = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('email_templates').update(drafts[id]).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-email-templates'] }); toast.success('Saved'); },
    onError: () => toast.error('Save failed'),
  });

  return (
    <>
      <Helmet><title>Email Templates | Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Email Templates</h1>
      <p className="text-sm text-muted-foreground mb-6">Use {'{{variable}}'} placeholders. Available: {'{{customer_name}}, {{order_number}}, {{total}}, {{courier}}, {{tracking_number}}, {{recovery_url}}, {{item_count}}, {{subtotal}}'}</p>

      <div className="space-y-4">
        {templates?.map(t => {
          const d = drafts[t.id] || { subject: t.subject, body_html: t.body_html, is_active: t.is_active };
          return (
            <Card key={t.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">{t.name} <span className="text-xs font-normal text-muted-foreground ml-2">{t.key}</span></CardTitle>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2"><Switch checked={d.is_active} onCheckedChange={v => setDrafts(p => ({ ...p, [t.id]: { ...d, is_active: v } }))} /><Label className="text-xs">Active</Label></div>
                  <Button size="sm" onClick={() => save.mutate(t.id)}><Save className="h-4 w-4 mr-1" />Save</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div><Label>Subject</Label><Input value={d.subject} onChange={e => setDrafts(p => ({ ...p, [t.id]: { ...d, subject: e.target.value } }))} /></div>
                <div><Label>HTML Body</Label><Textarea rows={8} className="font-mono text-xs" value={d.body_html} onChange={e => setDrafts(p => ({ ...p, [t.id]: { ...d, body_html: e.target.value } }))} /></div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
};

export default AdminEmailTemplates;
