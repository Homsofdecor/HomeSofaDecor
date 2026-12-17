import SEOHead from '@/components/SEOHead';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { useParams, Link } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, ChevronRight, MessageCircle, Printer } from 'lucide-react';
import { format } from 'date-fns';
import OrderStatusTimeline from '@/components/OrderStatusTimeline';
import Invoice from '@/components/order/Invoice';
import { useState, useEffect } from 'react';
import { track } from '@/lib/analytics';
import { PHONE_PRIMARY_WA } from '@/config/business';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  thumbnail?: string;
}

const OrderConfirmation = () => {
  const { id } = useParams();
  const [showInvoice, setShowInvoice] = useState(false);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*').eq('id', id!).single();
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading order details...</div>;
  if (!order) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Order not found.</div>;

  const orderItems = (order.items as unknown as OrderItem[]) || [];

  // Fire purchase event once per order
  useEffect(() => {
    if (!order) return;
    const key = `purchase_tracked_${order.id}`;
    if (sessionStorage.getItem(key)) return;
    track.purchase(
      order.order_number || order.id,
      Number(order.total),
      orderItems.map((i: any) => ({ item_id: i.id || i.product_id, item_name: i.name, price: Number(i.price), quantity: i.quantity })),
    );
    sessionStorage.setItem(key, '1');
  }, [order, orderItems]);

  if (showInvoice) {
    return (
      <div className="py-6">
        <div className="container mx-auto px-4 mb-4 flex gap-2 no-print">
          <Button variant="outline" onClick={() => setShowInvoice(false)}>← Back</Button>
          <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print / Save PDF</Button>
        </div>
        <Invoice order={order} />
      </div>
    );
  }

  return (
    <>
      <SEOHead title="Order Confirmed | HOMSOFADECOR" description="Your order has been confirmed." noIndex />
      <section className="py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Order Confirmation</span>
          </nav>

          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h1 className="font-heading text-3xl font-bold text-foreground mb-2">Thank You for Your Order!</h1>
              <p className="text-muted-foreground">Your order has been placed successfully.</p>
            </div>

            {/* Status timeline */}
            <div className="mb-6">
              <OrderStatusTimeline status={order.status} />
            </div>

            {/* Order Info */}
            <div className="border border-border rounded-lg p-6 mb-6 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="text-lg font-bold text-foreground">{order.order_number}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Date</p>
                  <p className="text-foreground">{format(new Date(order.created_at), 'dd MMM yyyy, hh:mm a')}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge variant="secondary" className="capitalize">{order.status}</Badge>
                <Badge variant="outline" className="capitalize">{order.payment_status}</Badge>
              </div>
            </div>

            {/* Items */}
            <div className="border border-border rounded-lg p-6 mb-6">
              <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Order Items</h2>
              <div className="space-y-3">
                {orderItems.map((item, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    {item.thumbnail && (
                      <OptimizedImage src={item.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={item.name} className="w-12 h-12 object-cover rounded border border-border" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium text-foreground">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border mt-4 pt-4 space-y-1 text-sm">
                {order.subtotal && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span><span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span><span>{Number(order.shipping_cost) === 0 ? 'Free' : `₹${Number(order.shipping_cost).toLocaleString('en-IN')}`}</span>
                </div>
                <div className="flex justify-between font-bold text-foreground text-lg border-t border-border pt-2 mt-2">
                  <span>Total</span><span>₹{Number(order.total).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="border border-border rounded-lg p-6 mb-6">
              <h2 className="font-heading text-lg font-semibold text-foreground mb-2">Shipping Address</h2>
              <p className="text-muted-foreground text-sm">
                {order.customer_name}<br />
                {order.shipping_address}<br />
                {order.shipping_city}{order.shipping_state ? `, ${order.shipping_state}` : ''} {order.shipping_pincode}
              </p>
            </div>

            {/* Confirmation message */}
            <div className="bg-muted rounded-lg p-6 mb-6 text-center">
              <p className="text-foreground font-medium">You'll receive a confirmation call shortly at <strong>{order.customer_phone}</strong></p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <Link to="/products">Continue Shopping</Link>
              </Button>
              <Button variant="outline" size="lg" onClick={() => setShowInvoice(true)} className="no-print">
                <Printer className="mr-2 h-4 w-4" />
                Download Invoice
              </Button>
              <Button asChild variant="outline" size="lg" className="no-print">
                <Link to={`/track-order?o=${order.order_number}&e=${encodeURIComponent(order.customer_email)}`}>Track Order</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="no-print">
                <a
                  href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent(`Hi, I have a question about my order ${order.order_number}.`)}`}
                  target="_blank" rel="noopener noreferrer"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default OrderConfirmation;
