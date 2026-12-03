import { Helmet } from '@/lib/helmet-compat';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { lookupOrderFn } from '@/lib/orders.functions';
import { useServerFn } from '@tanstack/react-start';
import { toast } from 'sonner';
import OrderStatusTimeline from '@/components/OrderStatusTimeline';
import { Badge } from '@/components/ui/badge';

const formatINR = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

const TrackOrder = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const lookupOrderSrv = useServerFn(lookupOrderFn);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOrder(null);
    const data = await lookupOrderSrv({
      data: { orderNumber: orderNumber.trim(), email: email.trim() },
    }).catch(() => null);
    setLoading(false);
    if (!data || !('order' in data) || !data.order) { toast.error('We could not find that order. Check the order number and email.'); return; }
    setOrder(data.order);
  };

  return (
    <>
      <Helmet><title>Track Your Order | HOMSOFADECOR</title>
        <meta name="description" content="Track your HOMSOFADECOR order status with your order number and email." />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
      <div className="container mx-auto px-4 py-8 md:py-12 max-w-2xl">
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-primary mb-2">Track Your Order</h1>
        <p className="text-muted-foreground text-sm mb-6">Enter your order number and email to see live status.</p>

        <form onSubmit={lookup} className="bg-card border border-border rounded-lg p-4 md:p-6 space-y-3">
          <div><Label>Order Number</Label><Input placeholder="HSD-10001" value={orderNumber} onChange={e => setOrderNumber(e.target.value)} required /></div>
          <div><Label>Email used at checkout</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <Button type="submit" disabled={loading} className="w-full h-11">{loading ? 'Looking up…' : 'Track Order'}</Button>
        </form>

        {order && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="font-semibold">{order.order_number}</div>
                <div className="text-xs text-muted-foreground">Placed {new Date(order.created_at).toLocaleDateString('en-IN')}</div>
              </div>
              <div className="flex gap-2">
                <Badge variant={order.payment_status === 'paid' ? 'default' : 'secondary'}>{order.payment_status}</Badge>
                <Badge variant="outline">{order.status}</Badge>
              </div>
            </div>
            <OrderStatusTimeline status={order.status} />
            {order.tracking_number && (
              <div className="bg-muted/30 border border-border rounded-lg p-3 text-sm">
                <span className="text-muted-foreground">Tracking:</span> {order.courier ? `${order.courier} - ` : ''}{order.tracking_number}
              </div>
            )}
            <div className="bg-card border border-border rounded-lg p-4 text-sm">
              <div className="flex justify-between font-semibold"><span>Total</span><span>{formatINR(Number(order.total))}</span></div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TrackOrder;