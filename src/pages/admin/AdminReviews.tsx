import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Star, Check, Trash2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const ReviewList = ({ approved }: { approved: boolean }) => {
  const qc = useQueryClient();
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews', approved],
    queryFn: async () => {
      const { data } = await supabase
        .from('product_reviews_admin' as any)
        .select('*')
        .eq('is_approved', approved)
        .order('created_at', { ascending: false });
      return data || [];
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: any }) => {
      const { error } = await supabase.from('product_reviews').update(patch).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-reviews'] });
      qc.invalidateQueries({ queryKey: ['product-reviews'] });
      toast.success('Review updated');
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('product_reviews').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-reviews'] }); toast.success('Deleted'); },
  });

  if (isLoading) return <p className="text-muted-foreground p-4">Loading...</p>;
  if (!reviews || reviews.length === 0) return <p className="text-muted-foreground p-4 text-center">No {approved ? 'approved' : 'pending'} reviews.</p>;

  return (
    <div className="space-y-3">
      {reviews.map((r: any) => (
        <div key={r.id} className="border border-border rounded-lg p-4">
          <div className="flex items-start justify-between flex-wrap gap-2 mb-2">
            <div>
              <p className="font-semibold text-foreground">{r.customer_name}</p>
              <p className="text-xs text-muted-foreground">on {r.product_name} · {format(new Date(r.created_at), 'dd MMM yyyy, hh:mm a')}</p>
            </div>
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(n => <Star key={n} className={`h-4 w-4 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/30'}`} />)}
            </div>
          </div>
          {r.title && <p className="font-semibold text-foreground">{r.title}</p>}
          <p className="text-sm text-muted-foreground whitespace-pre-line">{r.body}</p>
          <div className="flex items-center gap-2 mt-3">
            {!approved && (
              <Button size="sm" onClick={() => update.mutate({ id: r.id, patch: { is_approved: true } })}>
                <Check className="h-3 w-3 mr-1" />Approve
              </Button>
            )}
            {approved && (
              <Button size="sm" variant="outline" onClick={() => update.mutate({ id: r.id, patch: { is_approved: false } })}>Unapprove</Button>
            )}
            <Button size="sm" variant="outline" onClick={() => update.mutate({ id: r.id, patch: { is_verified_purchase: !r.is_verified_purchase } })}>
              <ShieldCheck className="h-3 w-3 mr-1" />{r.is_verified_purchase ? 'Remove Verified' : 'Mark Verified'}
            </Button>
            <Button size="sm" variant="outline" className="text-destructive" onClick={() => { if (confirm('Delete this review?')) del.mutate(r.id); }}>
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

const AdminReviews = () => (
  <div>
    <Helmet><title>Reviews | Admin</title></Helmet>
    <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Product Reviews</h1>
    <Tabs defaultValue="pending">
      <TabsList>
        <TabsTrigger value="pending">Pending</TabsTrigger>
        <TabsTrigger value="approved">Approved</TabsTrigger>
      </TabsList>
      <TabsContent value="pending" className="mt-4"><ReviewList approved={false} /></TabsContent>
      <TabsContent value="approved" className="mt-4"><ReviewList approved={true} /></TabsContent>
    </Tabs>
  </div>
);

export default AdminReviews;
