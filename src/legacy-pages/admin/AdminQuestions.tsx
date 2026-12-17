import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useState } from 'react';
import { Check, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const AdminQuestions = () => {
  const qc = useQueryClient();
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const { data: questions, isLoading } = useQuery({
    queryKey: ['admin-questions'],
    queryFn: async () => {
      const { data } = await supabase.from('product_questions').select('*, products(name, slug)').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: any }) => {
      const { error } = await supabase.from('product_questions').update(patch).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-questions'] }); toast.success('Updated'); },
    onError: () => toast.error('Update failed'),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('product_questions').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-questions'] }); toast.success('Deleted'); },
  });

  return (
    <>
      <Helmet><title>Q&A | HOMSOFADECOR Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Product Questions</h1>
      {isLoading ? <p className="text-muted-foreground">Loading…</p> : questions?.length === 0 ? (
        <p className="text-muted-foreground">No questions yet.</p>
      ) : (
        <div className="space-y-4">
          {questions?.map((q: any) => (
            <Card key={q.id}>
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <p className="text-sm text-muted-foreground">{q.products?.name || 'Product'} · {q.customer_name} · {format(new Date(q.created_at), 'dd MMM yyyy')}</p>
                    <p className="font-medium text-foreground mt-1">{q.question}</p>
                  </div>
                  <Badge variant={q.is_approved ? 'default' : 'secondary'}>{q.is_approved ? 'Approved' : 'Pending'}</Badge>
                </div>
                <Textarea
                  placeholder="Write your answer..."
                  value={answers[q.id] ?? q.answer ?? ''}
                  onChange={e => setAnswers(p => ({ ...p, [q.id]: e.target.value }))}
                  rows={3}
                />
                <div className="flex gap-2 flex-wrap">
                  <Button size="sm" onClick={() => update.mutate({ id: q.id, patch: { answer: answers[q.id] ?? q.answer, answered_at: new Date().toISOString(), is_approved: true } })}>
                    <Check className="h-3.5 w-3.5 mr-1" />Save & Approve
                  </Button>
                  {!q.is_approved && (
                    <Button size="sm" variant="outline" onClick={() => update.mutate({ id: q.id, patch: { is_approved: true } })}>Approve as-is</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => del.mutate(q.id)}><Trash2 className="h-3.5 w-3.5 mr-1" />Delete</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default AdminQuestions;