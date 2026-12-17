import SEOHead from '@/components/SEOHead';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from '@/lib/router-compat';
import { toast } from 'sonner';
import { ChevronRight, Loader2, MessageCircle, CreditCard, Banknote, Tag, X } from 'lucide-react';
import TrustBadges from '@/components/checkout/TrustBadges';
import { useServerFn } from '@/lib/use-server-fn';
import { placeOrderFn, saveAbandonedCartFn, validateCouponFn, createRazorpayOrderFn, verifyRazorpayPaymentFn } from '@/lib/next-actions';
import { track } from '@/lib/analytics';
import { PHONE_PRIMARY_WA } from '@/config/business';

declare global {
  interface Window {
    Razorpay: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    shipping_address: '', shipping_city: 'Bengaluru', shipping_state: 'Karnataka',
    shipping_pincode: '', notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount_amount: number; description?: string | null } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const placeOrderSrv = useServerFn(placeOrderFn);
  const validateCouponSrv = useServerFn(validateCouponFn);
  const saveAbandonedCartSrv = useServerFn(saveAbandonedCartFn);
  const createRazorpayOrderSrv = useServerFn(createRazorpayOrderFn);
  const verifyRazorpayPaymentSrv = useServerFn(verifyRazorpayPaymentFn);

  // Guard so clearing the cart after a successful order doesn't bounce the
  // customer to /cart before the confirmation page navigation lands.
  const orderPlacedRef = useRef(false);

  useEffect(() => {
    if (items.length === 0 && !orderPlacedRef.current) navigate('/cart');
  }, [items, navigate]);

  // Fire once per checkout visit, not on every re-render as items/quantity
  // change - the "checkout start" moment is landing on this page with a
  // real cart, not any particular edit made once here.
  const checkoutStartTracked = useRef(false);
  useEffect(() => {
    if (checkoutStartTracked.current || items.length === 0) return;
    checkoutStartTracked.current = true;
    track.beginCheckout(totalPrice, items.map(i => ({ item_id: i.id, item_name: i.name, price: i.sale_price || i.price, quantity: i.quantity })));
  }, [items, totalPrice]);


  // Prefill from profile + default address
  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: profile }, { data: addr }] = await Promise.all([
        supabase.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle(),
        supabase.from('customer_addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }).limit(1).maybeSingle(),
      ]);
      setForm(prev => ({
        ...prev,
        customer_name: prev.customer_name || addr?.full_name || profile?.full_name || '',
        customer_email: prev.customer_email || user.email || '',
        customer_phone: prev.customer_phone || addr?.phone || profile?.phone || '',
        shipping_address: prev.shipping_address || addr?.address_line || '',
        shipping_city: addr?.city || prev.shipping_city,
        shipping_state: addr?.state || prev.shipping_state,
        shipping_pincode: prev.shipping_pincode || addr?.pincode || '',
      }));
    })();
  }, [user]);

  const shippingCost = useMemo(() => {
    if (!form.shipping_pincode || form.shipping_pincode.length < 3) return 0;
    return form.shipping_pincode.startsWith('560') ? 0 : 500;
  }, [form.shipping_pincode]);

  const discountAmount = appliedCoupon?.discount_amount || 0;
  const grandTotal = Math.max(0, totalPrice - discountAmount + shippingCost);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.customer_name.trim()) errs.customer_name = 'Name is required';
    if (!form.customer_email.trim()) errs.customer_email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) errs.customer_email = 'Invalid email';
    if (!form.customer_phone.trim()) errs.customer_phone = 'Phone is required';
    else if (!/^[6-9]\d{9}$/.test(form.customer_phone)) errs.customer_phone = 'Enter valid 10-digit mobile number';
    if (!form.shipping_address.trim()) errs.shipping_address = 'Address is required';
    if (!form.shipping_city.trim()) errs.shipping_city = 'City is required';
    if (!form.shipping_state.trim()) errs.shipping_state = 'State is required';
    if (!form.shipping_pincode.trim()) errs.shipping_pincode = 'Pincode is required';
    else if (!/^\d{6}$/.test(form.shipping_pincode)) errs.shipping_pincode = 'Enter valid 6-digit pincode';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (field: string, value: string) => {
    setForm(p => ({ ...p, [field]: value }));
    if (errors[field]) setErrors(p => { const n = { ...p }; delete n[field]; return n; });
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const data = await validateCouponSrv({
        data: { code: couponCode.trim(), subtotal: totalPrice, email: form.customer_email },
      });
      if (!data?.valid || !data.coupon) { toast.error(data?.error || 'Invalid coupon'); return; }
      setAppliedCoupon({
        code: data.coupon.code,
        discount_amount: data.discount_amount,
        description: data.coupon.description,
      });
      toast.success(`Coupon applied - saved ₹${data.discount_amount.toLocaleString('en-IN')}`);
    } catch {
      toast.error('Could not validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCouponCode(''); };

  // Capture abandoned cart when user enters email + has items
  useEffect(() => {
    if (!form.customer_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customer_email)) return;
    if (items.length === 0) return;
    const t = setTimeout(() => {
      saveAbandonedCartSrv({
        data: {
          email: form.customer_email,
          phone: form.customer_phone || null,
          customer_name: form.customer_name || null,
          items: items.map(i => ({ id: i.id, name: i.name, price: i.price, sale_price: i.sale_price, quantity: i.quantity, thumbnail: i.thumbnail })),
          subtotal: totalPrice,
        },
      }).then(() => {}, () => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [form.customer_email, form.customer_phone, form.customer_name, items.length]);

  const placeOrderViaEdge = async () => {
    const data = await placeOrderSrv({
      data: {
        items: items.map(i => ({ product_id: i.id, quantity: i.quantity })),
        ...form,
        payment_method: paymentMethod,
        coupon_code: appliedCoupon?.code || null,
      },
    });
    if (data?.error) throw new Error(data.error);
    return data.order_id as string;
  };

  const handleOnlinePayment = async (orderId: string) => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      toast.error('Failed to load payment gateway. Please try again.');
      return;
    }

    const rpOrder = await createRazorpayOrderSrv({ data: { order_id: orderId } }).catch(() => null);

    if (!rpOrder || 'error' in rpOrder || !rpOrder.razorpay_order_id) {
      toast.error('Failed to initialize payment. Please try again.');
      return;
    }

    const options = {
      key: rpOrder.key_id,
      amount: rpOrder.amount,
      currency: rpOrder.currency,
      name: 'HOMSOFADECOR',
      description: `Order Payment`,
      order_id: rpOrder.razorpay_order_id,
      prefill: {
        name: form.customer_name,
        email: form.customer_email,
        contact: form.customer_phone,
      },
      theme: { color: '#8B5E3C' },
      handler: async (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
        // Verify payment
        const verifyData = await verifyRazorpayPaymentSrv({
          data: {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            order_id: orderId,
          },
        }).catch(() => null);

        if (!verifyData || !('success' in verifyData) || !verifyData.success) {
          toast.error('Payment verification failed. Please contact support.');
          return;
        }

        orderPlacedRef.current = true;
        clearCart();
        toast.success('Payment successful! Order confirmed.');
        navigate(`/order-confirmation/${orderId}`);
      },
      modal: {
        ondismiss: () => {
          toast.info('Payment cancelled. Your order is saved - you can retry or choose Cash on Delivery.');
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (response: any) => {
      console.error('Payment failed:', response.error);
      toast.error(`Payment failed: ${response.error.description}`);
    });
    rzp.open();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (items.length === 0) { toast.error('Cart is empty'); return; }

    setLoading(true);
    try {
      const orderId = await placeOrderViaEdge();

      if (paymentMethod === 'online') {
        await handleOnlinePayment(orderId);
        setLoading(false);
      } else {
        orderPlacedRef.current = true;
        clearCart();
        toast.success('Order placed successfully!');
        navigate(`/order-confirmation/${orderId}`);
      }
    } catch (err) {
      toast.error((err as Error)?.message || 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <SEOHead
        title="Checkout | HOMSOFADECOR"
        description="Complete your custom sofa and furniture order securely at HOMSOFADECOR."
        noIndex
      />
    );
  }

  return (
    <>
      <SEOHead
        title="Checkout | HOMSOFADECOR"
        description="Complete your custom sofa and furniture order securely at HOMSOFADECOR."
        noIndex
      />
      <section className="py-8">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/cart" className="hover:text-foreground">Cart</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Checkout</span>
          </nav>

          <h1 className="font-heading text-3xl font-bold text-foreground mb-8">Checkout</h1>
          <TrustBadges />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">
              <h2 className="font-heading text-xl font-semibold text-foreground">Shipping Details</h2>

              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input id="name" placeholder="Full Name" value={form.customer_name} onChange={e => handleChange('customer_name', e.target.value)} className={errors.customer_name ? 'border-destructive' : ''} />
                {errors.customer_name && <p className="text-sm text-destructive mt-1">{errors.customer_name}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input id="email" type="email" placeholder="Email" value={form.customer_email} onChange={e => handleChange('customer_email', e.target.value)} className={errors.customer_email ? 'border-destructive' : ''} />
                  {errors.customer_email && <p className="text-sm text-destructive mt-1">{errors.customer_email}</p>}
                </div>
                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input id="phone" placeholder="10-digit mobile number" value={form.customer_phone} onChange={e => handleChange('customer_phone', e.target.value)} className={errors.customer_phone ? 'border-destructive' : ''} />
                  {errors.customer_phone && <p className="text-sm text-destructive mt-1">{errors.customer_phone}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="address">Shipping Address *</Label>
                <Textarea id="address" placeholder="Full shipping address" value={form.shipping_address} onChange={e => handleChange('shipping_address', e.target.value)} className={errors.shipping_address ? 'border-destructive' : ''} />
                {errors.shipping_address && <p className="text-sm text-destructive mt-1">{errors.shipping_address}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" placeholder="City" value={form.shipping_city} onChange={e => handleChange('shipping_city', e.target.value)} className={errors.shipping_city ? 'border-destructive' : ''} />
                  {errors.shipping_city && <p className="text-sm text-destructive mt-1">{errors.shipping_city}</p>}
                </div>
                <div>
                  <Label htmlFor="state">State *</Label>
                  <Input id="state" placeholder="State" value={form.shipping_state} onChange={e => handleChange('shipping_state', e.target.value)} className={errors.shipping_state ? 'border-destructive' : ''} />
                  {errors.shipping_state && <p className="text-sm text-destructive mt-1">{errors.shipping_state}</p>}
                </div>
                <div>
                  <Label htmlFor="pincode">Pincode *</Label>
                  <Input id="pincode" placeholder="6-digit pincode" value={form.shipping_pincode} onChange={e => handleChange('shipping_pincode', e.target.value)} className={errors.shipping_pincode ? 'border-destructive' : ''} />
                  {errors.shipping_pincode && <p className="text-sm text-destructive mt-1">{errors.shipping_pincode}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Order Notes (optional)</Label>
                <Textarea id="notes" placeholder="Any special instructions..." value={form.notes} onChange={e => handleChange('notes', e.target.value)} />
              </div>

              <div className="border border-border rounded-lg p-5">
                <h3 className="font-heading text-lg font-semibold text-foreground mb-3">Payment Method</h3>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                  <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
                    <RadioGroupItem value="online" id="online" />
                    <Label htmlFor="online" className="flex items-center gap-2 cursor-pointer flex-1">
                      <CreditCard className="h-4 w-4 text-primary" />
                      <div>
                        <span className="font-medium">Pay Online</span>
                        <p className="text-xs text-muted-foreground">UPI, Cards, Net Banking, Wallets</p>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod" className="flex items-center gap-2 cursor-pointer flex-1">
                      <Banknote className="h-4 w-4 text-primary" />
                      <div>
                        <span className="font-medium">Cash on Delivery</span>
                        <p className="text-xs text-muted-foreground">Pay when you receive your order</p>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" size="lg" className="w-full min-h-[44px] bg-secondary text-secondary-foreground hover:bg-secondary/90" disabled={loading}>
                {loading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
                ) : paymentMethod === 'online' ? (
                  `Pay Online - ₹${grandTotal.toLocaleString('en-IN')}`
                ) : (
                  `Place Order - ₹${grandTotal.toLocaleString('en-IN')}`
                )}
              </Button>

              <a
                href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%20need%20help%20with%20my%20order.`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mt-2"
              >
                <MessageCircle className="h-4 w-4" /> Need help? Chat on WhatsApp
              </a>
            </form>

            {/* Order Summary */}
            <div className="border border-border rounded-lg p-6 h-fit sticky top-4">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Order Summary</h3>
              <div className="space-y-3 mb-4">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    {item.thumbnail && (
                      <OptimizedImage src={item.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={item.name} className="w-12 h-12 object-cover rounded border border-border" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium text-foreground whitespace-nowrap">
                      ₹{((item.sale_price || item.price) * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-border pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span><span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-700">
                    <span className="flex items-center gap-1"><Tag className="h-3 w-3" />{appliedCoupon.code}</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{shippingCost === 0 ? <span className="text-green-600">Free</span> : `₹${shippingCost}`}</span>
                </div>
                {shippingCost === 0 && form.shipping_pincode.startsWith('560') && (
                  <p className="text-xs text-green-600">Free delivery in Bengaluru!</p>
                )}
                <div className="border-t border-border pt-2 flex justify-between font-bold text-foreground text-lg">
                  <span>Total</span><span>₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>

                {/* Coupon */}
                <div className="border-t border-border pt-3">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded px-3 py-2">
                      <div className="text-xs">
                        <p className="font-semibold text-green-800">{appliedCoupon.code} applied</p>
                        {appliedCoupon.description && <p className="text-green-700">{appliedCoupon.description}</p>}
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={removeCoupon}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Coupon code"
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        className="font-mono text-sm h-9"
                      />
                      <Button type="button" variant="outline" size="sm" onClick={applyCoupon} disabled={couponLoading || !couponCode.trim()}>
                        {couponLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : 'Apply'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Checkout;
