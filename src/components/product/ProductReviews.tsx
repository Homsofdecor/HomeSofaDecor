import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, ShieldCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Link } from '@/lib/router-compat';

const StarRow = ({ rating, size = 'h-4 w-4', interactive = false, onChange }: { rating: number; size?: string; interactive?: boolean; onChange?: (n: number) => void }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map(n => (
      <button
        key={n}
        type="button"
        onClick={() => interactive && onChange?.(n)}
        className={interactive ? 'cursor-pointer' : 'cursor-default'}
        disabled={!interactive}
        aria-label={`${n} stars`}
      >
        <Star className={`${size} ${n <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}`} />
      </button>
    ))}
  </div>
);

const ProductReviews = ({ productId }: { productId: string }) => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const { data: reviews, isLoading, isError, refetch } = useQuery({
    queryKey: ['product-reviews', productId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('product_reviews_public')
        .select('id, product_id, user_id, customer_name, rating, title, body, is_verified_purchase, is_approved, created_at, updated_at')
        .eq('product_id', productId)
        .eq('is_approved', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Array<{
        id: string; product_id: string; user_id: string | null;
        customer_name: string; rating: number; title: string | null;
        body: string; is_verified_purchase: boolean; is_approved: boolean;
        created_at: string; updated_at: string;
      }>;
    },
  });

  const avg = reviews && reviews.length > 0
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim() || !name.trim()) return toast.error('Name and review are required');
    setSubmitting(true);
    const { error } = await supabase.from('product_reviews').insert({
      product_id: productId,
      user_id: user?.id || null,
      customer_name: name.trim(),
      customer_email: email.trim() || user?.email || null,
      rating,
      title: title.trim() || null,
      body: body.trim(),
      is_approved: false,
    });
    setSubmitting(false);
    if (error) { toast.error('Could not submit review'); return; }
    toast.success('Thank you! Your review will appear after approval.');
    setTitle(''); setBody(''); setRating(5); setShowForm(false);
    qc.invalidateQueries({ queryKey: ['product-reviews', productId] });
  };

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h2 className="font-heading text-2xl font-bold text-foreground">Customer Reviews</h2>
          {reviews && reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-1">
              <StarRow rating={Math.round(avg)} />
              <span className="text-sm text-muted-foreground">{avg.toFixed(1)} out of 5 · {reviews.length} review{reviews.length === 1 ? '' : 's'}</span>
            </div>
          )}
        </div>
        <Button variant="outline" onClick={() => setShowForm(s => !s)}>
          {showForm ? 'Cancel' : 'Write a Review'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="border border-border rounded-lg p-5 mb-8 space-y-4 bg-muted/30">
          <div>
            <Label className="mb-2 block">Your Rating *</Label>
            <StarRow rating={rating} size="h-7 w-7" interactive onChange={setRating} />
          </div>
          {!user && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Name *</Label>
                <Input value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div>
                <Label>Email (optional)</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>
          )}
          {user && !name && (
            <div>
              <Label>Display Name *</Label>
              <Input value={name} onChange={e => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <Label>Review Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Great quality, fast delivery" />
          </div>
          <div>
            <Label>Your Review *</Label>
            <Textarea value={body} onChange={e => setBody(e.target.value)} rows={4} required placeholder="Tell others what you loved about this product..." />
          </div>
          {!user && (
            <p className="text-xs text-muted-foreground">
              <Link to="/auth" className="text-secondary hover:underline">Login</Link> to get a verified-purchase badge.
            </p>
          )}
          <Button type="submit" disabled={submitting} className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
            {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Submitting...</> : 'Submit Review'}
          </Button>
        </form>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : isError ? (
        <div className="text-sm text-muted-foreground border border-border rounded-lg p-4">
          Couldn't load reviews right now.{' '}
          <button type="button" onClick={() => refetch()} className="text-secondary hover:underline font-medium">
            Try again
          </button>
        </div>
      ) : reviews && reviews.length === 0 ? (
        <p className="text-muted-foreground">Be the first to review this product.</p>
      ) : (
        <div className="space-y-5">
          {reviews?.map(r => (
            <div key={r.id} className="border border-border rounded-lg p-5">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-foreground">{r.customer_name}</span>
                  {r.is_verified_purchase && (
                    <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      <ShieldCheck className="h-3 w-3" />Verified Purchase
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">{format(new Date(r.created_at), 'dd MMM yyyy')}</span>
              </div>
              <StarRow rating={r.rating} />
              {r.title && <p className="font-semibold text-foreground mt-2">{r.title}</p>}
              <p className="text-muted-foreground text-sm mt-1 leading-relaxed whitespace-pre-line">{r.body}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductReviews;
