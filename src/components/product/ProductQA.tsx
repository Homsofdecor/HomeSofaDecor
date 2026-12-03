import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { MessageSquare, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ProductQA = ({ productId }: { productId: string }) => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [question, setQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const { data: questions } = useQuery({
    queryKey: ['product-questions', productId],
    queryFn: async () => {
      const { data } = await supabase.from('product_questions').select('*').eq('product_id', productId).eq('is_approved', true).order('created_at', { ascending: false });
      return data || [];
    },
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !name.trim()) return toast.error('Name and question are required');
    setSubmitting(true);
    const { error } = await supabase.from('product_questions').insert({
      product_id: productId, user_id: user?.id || null,
      customer_name: name.trim(), question: question.trim(),
      is_approved: false,
    });
    setSubmitting(false);
    if (error) return toast.error('Could not submit question');
    toast.success('Thanks! Your question will appear after approval.');
    setQuestion(''); setShowForm(false);
    qc.invalidateQueries({ queryKey: ['product-questions', productId] });
  };

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-secondary" />
          <h2 className="font-heading text-2xl font-bold text-foreground">Questions & Answers</h2>
        </div>
        <Button variant="outline" onClick={() => setShowForm(s => !s)}>{showForm ? 'Cancel' : 'Ask a Question'}</Button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="border border-border rounded-lg p-5 mb-6 space-y-3 bg-muted/30">
          {!user && (
            <div><Label>Your Name *</Label><Input value={name} onChange={e => setName(e.target.value)} required /></div>
          )}
          {user && !name && (
            <div><Label>Display Name *</Label><Input value={name} onChange={e => setName(e.target.value)} required /></div>
          )}
          <div><Label>Question *</Label><Textarea value={question} onChange={e => setQuestion(e.target.value)} rows={3} required placeholder="e.g. Is this sofa available in dark grey?" /></div>
          <Button type="submit" disabled={submitting} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
            {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting…</> : 'Submit Question'}
          </Button>
        </form>
      )}

      {questions && questions.length === 0 ? (
        <p className="text-muted-foreground text-sm">No questions yet. Be the first to ask!</p>
      ) : (
        <div className="space-y-4">
          {questions?.map(q => (
            <div key={q.id} className="border border-border rounded-lg p-5">
              <div className="flex items-start gap-2 mb-2">
                <span className="bg-muted text-muted-foreground text-xs font-bold w-5 h-5 rounded flex items-center justify-center">Q</span>
                <div className="flex-1">
                  <p className="text-foreground">{q.question}</p>
                  <p className="text-xs text-muted-foreground mt-1">- {q.customer_name} · {format(new Date(q.created_at), 'dd MMM yyyy')}</p>
                </div>
              </div>
              {q.answer && (
                <div className="flex items-start gap-2 ml-7 mt-3 pt-3 border-t border-border">
                  <span className="bg-secondary text-secondary-foreground text-xs font-bold w-5 h-5 rounded flex items-center justify-center">A</span>
                  <div className="flex-1">
                    <p className="text-foreground text-sm whitespace-pre-line">{q.answer}</p>
                    <p className="text-xs text-secondary mt-1 inline-flex items-center gap-1"><Check className="h-3 w-3" />HOMSOFADECOR Team{q.answered_at ? ` · ${format(new Date(q.answered_at), 'dd MMM yyyy')}` : ''}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductQA;