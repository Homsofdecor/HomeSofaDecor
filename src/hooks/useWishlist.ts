import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from '@/lib/router-compat';

export const useWishlist = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const { data: ids = [] } = useQuery({
    queryKey: ['wishlist-ids', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('wishlists').select('product_id').eq('user_id', user!.id);
      return (data || []).map(d => d.product_id as string);
    },
  });

  const isWishlisted = (productId: string) => ids.includes(productId);

  const toggle = async (productId: string) => {
    if (!user) {
      toast.message('Please sign in to save items to your wishlist', {
        action: { label: 'Sign In', onClick: () => navigate('/auth') },
      });
      return;
    }
    if (isWishlisted(productId)) {
      await supabase.from('wishlists').delete().eq('user_id', user.id).eq('product_id', productId);
      toast.success('Removed from wishlist');
    } else {
      await supabase.from('wishlists').insert({ user_id: user.id, product_id: productId });
      toast.success('Added to wishlist');
    }
    qc.invalidateQueries({ queryKey: ['wishlist-ids', user.id] });
    qc.invalidateQueries({ queryKey: ['my-wishlist', user.id] });
  };

  return { ids, isWishlisted, toggle, enabled: !!user };
};