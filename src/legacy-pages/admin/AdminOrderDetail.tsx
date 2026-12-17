import { Helmet } from '@/lib/helmet-compat';
import { useParams, useNavigate } from '@/lib/router-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@/lib/use-server-fn';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import { ArrowLeft, Phone, CheckCircle, Truck, XCircle, ExternalLink, Printer } from 'lucide-react';
import { COURIER_OPTIONS, getCourierTrackingUrl } from '@/lib/courierTracking';
import Invoice from '@/components/order/Invoice';
import { notifyAdminFn } from '@/lib/next-actions';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800', confirmed: 'bg-blue-100 text-blue-800',
  processing: 'bg-orange-100 text-orange-800', shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800',
};

const AdminOrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [notes, setNotes] = useState('');
  const [courier, setCourier] = useState('');
  const [tracking, setTracking] = useState('');
  const notifyAdminSrv = useServerFn(notifyAdminFn);

  const { data: order } = useQuery({
    queryKey: ['admin-order', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('orders').select('*').eq('id', id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  useEffect(() => { if (order) { setNotes(order.notes || ''); setCourier(order.courier || ''); setTracking(order.tracking_number || ''); } }, [order]);

  const updateMutation = useMutation({
    mutationFn: async (updates: Record<string, any>) => {
      const { error } = await supabase.from('orders').update(updates as never).eq('id', id!);
      if (error) throw error;
      return updates;
    },
    onSuccess: (updates) => {
      qc.invalidateQueries({ queryKey: ['admin-order', id] });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Updated');
      if (order && (updates?.status || updates?.payment_status || updates?.tracking_number)) {
        const parts: string[] = [];
        if (updates.status) parts.push(`Status: ${updates.status}`);
        if (updates.payment_status) parts.push(`Payment: ${updates.payment_status}`);
        if (updates.tracking_number) parts.push(`Tracking: ${updates.tracking_number}${updates.courier ? ` (${updates.courier})` : ''}`);
        notifyAdminSrv({
          data: {
            subject: `[HSD] Order Update ${order.order_number} - ${updates.status || updates.payment_status || 'tracking'}`,
            name: order.customer_name,
            email: order.customer_email,
            phone: order.customer_phone,
            message: `Order ${order.order_number} updated.\n\n${parts.join('\n')}\n\nTotal: ₹${order.total}`,
          },
        });
      }
    },
    onError: () => toast.error('Update failed'),
  });

  if (!order) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  const items: any[] = Array.isArray(order.items) ? order.items : [];

  return (
    <>
      <Helmet><title>Order {order.order_number} | HOMSOFADECOR Admin</title></Helmet>
      <Button variant="ghost" className="mb-4" onClick={() => navigate('/admin/orders')}><ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders</Button>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Order {order.order_number}</h1>
          <p className="text-sm text-muted-foreground">{format(new Date(order.created_at), 'PPP p')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => updateMutation.mutate({ status: 'confirmed' })}><CheckCircle className="mr-2 h-4 w-4" /> Confirm</Button>
          <Button variant="outline" onClick={() => updateMutation.mutate({ status: 'shipped' })}><Truck className="mr-2 h-4 w-4" /> Ship</Button>
          <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print Invoice</Button>
          <Button variant="destructive" onClick={() => updateMutation.mutate({ status: 'cancelled' })}><XCircle className="mr-2 h-4 w-4" /> Cancel</Button>
        </div>
      </div>

      <div className="hidden print:block"><Invoice order={order} /></div>

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-sm font-medium">Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Order Status</label>
              <Select value={order.status} onValueChange={status => updateMutation.mutate({ status })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Payment Status</label>
              <Select value={order.payment_status} onValueChange={ps => updateMutation.mutate({ payment_status: ps })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['pending', 'paid', 'failed', 'refunded'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {order.payment_method && <p className="text-sm">Method: <span className="font-medium">{order.payment_method}</span></p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm font-medium">Customer</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p className="font-medium">{order.customer_name}</p>
            <p>{order.customer_email}</p>
            <a href={`tel:${order.customer_phone}`} className="flex items-center gap-1 text-primary hover:underline"><Phone className="h-3 w-3" />{order.customer_phone}</a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm font-medium">Shipping</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1">
            <p>{order.shipping_address}</p>
            {order.shipping_city && <p>{order.shipping_city}{order.shipping_state ? `, ${order.shipping_state}` : ''}</p>}
            {order.shipping_pincode && <p>PIN: {order.shipping_pincode}</p>}
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-sm font-medium">Items</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>SKU</TableHead><TableHead className="text-right">Qty</TableHead><TableHead className="text-right">Price</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader>
            <TableBody>
              {items.map((item: any, i: number) => (
                <TableRow key={i}>
                  <TableCell className="flex items-center gap-3">
                    {item.thumbnail && <OptimizedImage src={item.thumbnail} fallback={PLACEHOLDER_IMAGES.productDefault} alt="" className="h-10 w-10 rounded object-cover" />}
                    <span className="font-medium">{item.name || 'Product'}</span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.sku || '-'}</TableCell>
                  <TableCell className="text-right">{item.quantity || 1}</TableCell>
                  <TableCell className="text-right">₹{Number(item.price || 0).toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right font-medium">₹{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString('en-IN')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex justify-end mt-4">
            <div className="w-64 space-y-1 text-sm">
              {order.subtotal != null && <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>₹{Number(order.shipping_cost || 0).toLocaleString('en-IN')}</span></div>
              <div className="flex justify-between font-bold text-base border-t pt-1"><span>Total</span><span>₹{Number(order.total).toLocaleString('en-IN')}</span></div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-sm font-medium">Notes</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add internal notes..." rows={3} />
          <Button size="sm" onClick={() => updateMutation.mutate({ notes })}>Save Notes</Button>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-sm font-medium">Shipment Tracking</CardTitle></CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">Courier</label>
            <Select value={courier} onValueChange={setCourier}>
              <SelectTrigger><SelectValue placeholder="Select courier" /></SelectTrigger>
              <SelectContent>{COURIER_OPTIONS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Tracking Number</label>
            <Input value={tracking} onChange={e => setTracking(e.target.value)} placeholder="AWB / Tracking #" />
          </div>
          <div className="sm:col-span-2 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => updateMutation.mutate({ courier, tracking_number: tracking })}>Save Tracking</Button>
            {getCourierTrackingUrl(courier, tracking) && (
              <Button size="sm" variant="outline" asChild>
                <a href={getCourierTrackingUrl(courier, tracking)!} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />Open Tracking
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default AdminOrderDetail;
