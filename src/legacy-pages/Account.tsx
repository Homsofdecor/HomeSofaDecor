import { Helmet } from '@/lib/helmet-compat';
import { useEffect, useState } from 'react';
import { Navigate, Link, useSearchParams } from '@/lib/router-compat';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Package, MapPin, User, LogOut, Trash2, Sparkles, Gift, Copy } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const formatINR = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

const Account = () => {
  const { user, loading, signOut } = useAuth();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'orders';
  const { addItem } = useCart();

  // Profile
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const { data: orders } = useQuery({
    queryKey: ['my-orders', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*').eq('user_id', user!.id).order('created_at', { ascending: false });
      return data || [];
    },
  });

  const { data: addresses } = useQuery({
    queryKey: ['my-addresses', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('customer_addresses').select('*').eq('user_id', user!.id).order('is_default', { ascending: false });
      return data || [];
    },
  });

  const { data: wishlist } = useQuery({
    queryKey: ['my-wishlist', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data: items } = await supabase.from('wishlists').select('id, product_id, created_at').eq('user_id', user!.id).order('created_at', { ascending: false });
      if (!items?.length) return [];
      const ids = items.map(i => i.product_id);
      const { data: products } = await supabase.from('products').select('id, name, slug, price, sale_price, thumbnail, stock_status').in('id', ids);
      return items.map(i => ({ ...i, product: products?.find(p => p.id === i.product_id) }));
    },
  });

  const { data: loyalty } = useQuery({
    queryKey: ['loyalty', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const [{ data: balance }, { data: history }] = await Promise.all([
        supabase.rpc('get_loyalty_balance', { _user_id: user!.id }),
        supabase.from('loyalty_points').select('*').eq('user_id', user!.id).order('created_at', { ascending: false }).limit(20),
      ]);
      return { balance: (balance as unknown as number) || 0, history: history || [] };
    },
  });

  const { data: referrals } = useQuery({
    queryKey: ['referrals', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from('referrals').select('*').eq('referrer_user_id', user!.id).order('created_at', { ascending: false });
      return data || [];
    },
  });

  const myReferralCode = user ? `HSD-${user.id.slice(0, 6).toUpperCase()}` : '';
  const referralLink = typeof window !== 'undefined' ? `${window.location.origin}/auth?ref=${myReferralCode}` : '';
  const copyRef = () => { navigator.clipboard.writeText(referralLink); toast.success('Referral link copied!'); };

  if (loading) return <div className="min-h-[40vh] flex items-center justify-center"><p className="text-muted-foreground">Loading…</p></div>;
  if (!user) return <Navigate to="/auth?redirect=/account" replace />;

  const saveProfile = async () => {
    setSavingProfile(true);
    const { error } = await supabase.from('profiles').upsert({ id: user.id, full_name: fullName, phone });
    setSavingProfile(false);
    if (error) toast.error(error.message); else toast.success('Profile updated');
    qc.invalidateQueries({ queryKey: ['profile', user.id] });
  };

  const removeWish = async (id: string) => {
    const { error } = await supabase.from('wishlists').delete().eq('id', id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ['my-wishlist', user.id] });
  };

  const removeAddress = async (id: string) => {
    const { error } = await supabase.from('customer_addresses').delete().eq('id', id);
    if (error) toast.error(error.message); else qc.invalidateQueries({ queryKey: ['my-addresses', user.id] });
  };

  const moveToCart = (p: any) => {
    addItem({ id: p.id, name: p.name, price: p.price, sale_price: p.sale_price, thumbnail: p.thumbnail });
    toast.success(`${p.name} added to cart`);
  };

  return (
    <>
      <Helmet><title>My Account | HOMSOFADECOR</title>
        <meta name="robots" content="noindex" /></Helmet>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary">My Account</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Button variant="ghost" onClick={signOut} className="gap-2"><LogOut className="h-4 w-4" />Sign Out</Button>
        </div>

        <Tabs value={tab} onValueChange={(v) => setParams({ tab: v })}>
          <TabsList className="grid grid-cols-3 sm:grid-cols-6 max-w-3xl">
            <TabsTrigger value="orders" className="gap-1.5"><Package className="h-3.5 w-3.5" />Orders</TabsTrigger>
            <TabsTrigger value="wishlist" className="gap-1.5"><Heart className="h-3.5 w-3.5" />Wishlist</TabsTrigger>
            <TabsTrigger value="addresses" className="gap-1.5"><MapPin className="h-3.5 w-3.5" />Addresses</TabsTrigger>
            <TabsTrigger value="rewards" className="gap-1.5"><Sparkles className="h-3.5 w-3.5" />Rewards</TabsTrigger>
            <TabsTrigger value="referrals" className="gap-1.5"><Gift className="h-3.5 w-3.5" />Referrals</TabsTrigger>
            <TabsTrigger value="profile" className="gap-1.5"><User className="h-3.5 w-3.5" />Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="mt-6">
            {!orders?.length ? (
              <div className="text-center py-16 bg-muted/30 rounded-lg">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">You haven't placed any orders yet.</p>
                <Button asChild className="mt-4"><Link to="/products">Start Shopping</Link></Button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map(o => (
                  <Link key={o.id} to={`/account/orders/${o.id}`} className="block bg-card border border-border rounded-lg p-4 hover:border-primary transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-foreground">{o.order_number || o.id.slice(0, 8)}</div>
                        <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={o.payment_status === 'paid' ? 'default' : 'secondary'}>{o.payment_status}</Badge>
                        <Badge variant="outline">{o.status}</Badge>
                        <span className="font-semibold">{formatINR(Number(o.total))}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="wishlist" className="mt-6">
            {!wishlist?.length ? (
              <div className="text-center py-16 bg-muted/30 rounded-lg">
                <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">Your wishlist is empty.</p>
                <Button asChild className="mt-4"><Link to="/products">Browse Products</Link></Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {wishlist.filter(w => w.product).map(w => (
                  <div key={w.id} className="bg-card border border-border rounded-lg overflow-hidden">
                    <Link to={`/products/${w.product!.slug}`}>
                      <OptimizedImage src={w.product!.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={w.product!.name} className="w-full aspect-square object-cover" loading="lazy" />
                    </Link>
                    <div className="p-3">
                      <Link to={`/products/${w.product!.slug}`} className="text-sm font-medium line-clamp-2 hover:text-primary">{w.product!.name}</Link>
                      <div className="font-semibold mt-1">{formatINR(Number(w.product!.sale_price ?? w.product!.price))}</div>
                      <div className="flex gap-1.5 mt-2">
                        <Button size="sm" className="flex-1 h-8 text-xs" onClick={() => moveToCart(w.product)} disabled={w.product!.stock_status === 'out_of_stock'}>
                          {w.product!.stock_status === 'out_of_stock' ? 'Out of stock' : 'Add to Cart'}
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => removeWish(w.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="addresses" className="mt-6">
            {!addresses?.length ? (
              <div className="text-center py-16 bg-muted/30 rounded-lg">
                <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No saved addresses. Addresses are saved automatically when you check out.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {addresses.map(a => (
                  <div key={a.id} className="bg-card border border-border rounded-lg p-4 relative">
                    {a.is_default && <Badge className="absolute top-3 right-3">Default</Badge>}
                    <div className="font-semibold">{a.full_name}</div>
                    <div className="text-sm text-muted-foreground">{a.phone}</div>
                    <div className="text-sm mt-2">{a.address_line}</div>
                    <div className="text-sm">{a.city}, {a.state} - {a.pincode}</div>
                    <Button size="sm" variant="ghost" className="mt-2" onClick={() => removeAddress(a.id)}><Trash2 className="h-3.5 w-3.5 mr-1" />Remove</Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rewards" className="mt-6">
            <div className="bg-card border border-border rounded-lg p-6 max-w-2xl">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Loyalty balance</p>
                  <p className="font-heading text-3xl font-bold text-primary">{loyalty?.balance ?? 0} <span className="text-sm font-normal text-muted-foreground">points</span></p>
                </div>
                <Sparkles className="h-10 w-10 text-secondary" />
              </div>
              <p className="text-xs text-muted-foreground mb-4">Earn 1 point for every ₹100 spent. Redeem at checkout (coming soon).</p>
              {loyalty?.history?.length ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-sm font-semibold mb-2">Recent activity</p>
                  {loyalty.history.map((h: any) => (
                    <div key={h.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{h.reason} · {new Date(h.created_at).toLocaleDateString('en-IN')}</span>
                      <span className={h.points >= 0 ? 'text-primary font-medium' : 'text-destructive'}>{h.points >= 0 ? '+' : ''}{h.points}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No activity yet. Place your first order to earn points!</p>}
            </div>
          </TabsContent>

          <TabsContent value="referrals" className="mt-6">
            <div className="bg-card border border-border rounded-lg p-6 max-w-2xl">
              <h3 className="font-heading text-lg font-semibold mb-2">Refer & Earn</h3>
              <p className="text-sm text-muted-foreground mb-4">Share your link. When a friend places their first order, you both earn 500 loyalty points.</p>
              <div className="flex gap-2 mb-4">
                <Input value={referralLink} readOnly className="font-mono text-xs" />
                <Button onClick={copyRef} className="gap-1.5"><Copy className="h-3.5 w-3.5" />Copy</Button>
              </div>
              <p className="text-xs text-muted-foreground mb-4">Your code: <span className="font-mono font-semibold text-foreground">{myReferralCode}</span></p>
              {referrals?.length ? (
                <div className="border-t border-border pt-4 space-y-2">
                  <p className="text-sm font-semibold mb-2">Your referrals</p>
                  {referrals.map((r: any) => (
                    <div key={r.id} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{r.referee_email || 'Pending'}</span>
                      <Badge variant={r.status === 'completed' ? 'default' : 'secondary'}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-muted-foreground">No referrals yet.</p>}
            </div>
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <div className="max-w-md bg-card border border-border rounded-lg p-6 space-y-3">
              <div><Label>Full Name</Label><Input value={fullName} onChange={e => setFullName(e.target.value)} /></div>
              <div><Label>Phone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} /></div>
              <div><Label>Email</Label><Input value={user.email || ''} disabled /></div>
              <Button onClick={saveProfile} disabled={savingProfile}>{savingProfile ? 'Saving…' : 'Save Changes'}</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default Account;