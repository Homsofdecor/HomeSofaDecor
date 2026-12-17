import { Helmet } from '@/lib/helmet-compat';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { Navigate, useParams, Link } from '@/lib/router-compat';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import OrderStatusTimeline from '@/components/OrderStatusTimeline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { getCourierTrackingUrl } from '@/lib/courierTracking';

const formatINR = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

const AccountOrderDetail = () => {
  const { user, loading: authLoading } = useAuth();
  const { orderId } = useParams<{ orderId: string }>();

  const { data: order, isLoading } = useQuery({
    queryKey: ['my-order', orderId, user?.id],
    enabled: !!user && !!orderId,
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*').eq('id', orderId!).maybeSingle();
      return data;
    },
  });

  if (authLoading || isLoading) return <div className="min-h-[40vh] flex items-center justify-center"><p className="text-muted-foreground">Loading…</p></div>;
  if (!user) return <Navigate to={`/auth?redirect=/account/orders/${orderId}`} replace />;
  if (!order) return <div className="container mx-auto px-4 py-12 text-center"><p className="text-muted-foreground">Order not found.</p><Button asChild variant="outline" className="mt-4"><Link to="/account">Back to account</Link></Button></div>;

  const items = (order.items as any[]) || [];

  return (
    <>
      <Helmet><title>Order {order.order_number || order.id.slice(0, 8)} | HOMSOFADECOR</title>
        <meta name="robots" content="noindex" /></Helmet>
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <Link to="/account?tab=orders" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1 mb-4">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to orders
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="font-heading text-2xl font-bold text-primary">Order {order.order_number || order.id.slice(0, 8)}</h1>
            <p className="text-sm text-muted-foreground">Placed on {new Date(order.created_at).toLocaleString('en-IN')}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={order.payment_status === 'paid' ? 'default' : 'secondary'}>Payment: {order.payment_status}</Badge>
            <Badge variant="outline">{order.status}</Badge>
          </div>
        </div>

        <OrderStatusTimeline status={order.status} />

        {order.tracking_number && (
          <div className="mt-6 bg-muted/30 border border-border rounded-lg p-4">
            <div className="text-xs text-muted-foreground">Tracking</div>
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-medium">{order.courier ? `${order.courier} - ` : ''}{order.tracking_number}</div>
              {getCourierTrackingUrl(order.courier, order.tracking_number) && (
                <Button size="sm" variant="outline" asChild>
                  <a href={getCourierTrackingUrl(order.courier, order.tracking_number)!} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />Track Shipment
                  </a>
                </Button>
              )}
            </div>
          </div>
        )}

        <div className="mt-6 bg-card border border-border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Items</h2>
          <div className="divide-y divide-border">
            {items.map((it, i) => (
              <div key={i} className="flex items-center gap-3 py-3">
                {it.thumbnail && <OptimizedImage src={it.thumbnail} fallback={PLACEHOLDER_IMAGES.productDefault} alt={it.name} className="h-14 w-14 object-cover rounded" />}
                <div className="flex-1">
                  <div className="font-medium text-sm">{it.name}</div>
                  <div className="text-xs text-muted-foreground">Qty: {it.quantity}</div>
                </div>
                <div className="font-medium">{formatINR((it.sale_price ?? it.price) * it.quantity)}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-3 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(Number(order.subtotal || 0))}</span></div>
            {Number(order.discount_amount) > 0 && (
              <div className="flex justify-between text-green-700"><span>Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}</span><span>−{formatINR(Number(order.discount_amount))}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{Number(order.shipping_cost) === 0 ? 'Free' : formatINR(Number(order.shipping_cost))}</span></div>
            <div className="flex justify-between font-semibold text-base pt-1"><span>Total</span><span>{formatINR(Number(order.total))}</span></div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-semibold text-sm mb-2">Shipping Address</h3>
            <div className="text-sm">{order.customer_name}</div>
            <div className="text-sm text-muted-foreground">{order.customer_phone} · {order.customer_email}</div>
            <div className="text-sm mt-1">{order.shipping_address}</div>
            <div className="text-sm">{order.shipping_city}, {order.shipping_state} - {order.shipping_pincode}</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-semibold text-sm mb-2">Payment</h3>
            <div className="text-sm">Method: <span className="font-medium">{order.payment_method || '-'}</span></div>
            {order.payment_id && <div className="text-sm text-muted-foreground">Ref: {order.payment_id}</div>}
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountOrderDetail;