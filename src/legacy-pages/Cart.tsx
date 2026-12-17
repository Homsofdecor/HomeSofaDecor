import { Helmet } from '@/lib/helmet-compat';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Link } from '@/lib/router-compat';
import { Trash2, Plus, Minus, ShoppingBag, ChevronRight, Truck } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const Cart = () => {
  const { items, removeItem, updateQuantity, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <>
        <Helmet>
          <title>Your Cart | HOMSOFADECOR</title>
          <meta name="description" content="Review items in your HOMSOFADECOR shopping cart and proceed to checkout." />
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="font-heading text-3xl font-bold text-foreground mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8">Browse our collection and add items to your cart.</p>
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
              <Link to="/products">Browse Sofas</Link>
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Your Cart | HOMSOFADECOR</title>
        <meta name="description" content="Review items in your HOMSOFADECOR shopping cart and proceed to checkout." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <section className="py-8">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Cart</span>
          </nav>

          <h1 className="font-heading text-3xl font-bold text-foreground mb-8">Shopping Cart</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 p-4 border border-border rounded-lg">
                  <div className="w-24 h-24 bg-muted rounded overflow-hidden shrink-0">
                    <OptimizedImage src={item.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">₹{((item.sale_price || item.price)).toLocaleString('en-IN')} each</p>
                    <p className="text-secondary font-bold mt-1">₹{((item.sale_price || item.price) * item.quantity).toLocaleString('en-IN')}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease quantity of ${item.name}`}><Minus className="h-3 w-3" /></Button>
                      <span className="w-8 text-center font-medium" aria-live="polite">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase quantity of ${item.name}`}><Plus className="h-3 w-3" /></Button>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name} from cart`}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              ))}
            </div>
            <div className="border border-border rounded-lg p-6 h-fit">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="text-foreground">₹{totalPrice.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="text-foreground">Free</span></div>
              </div>
              <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2 mb-4">
                <Truck className="h-4 w-4" />
                <span>Free delivery in Bengaluru</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between font-semibold text-foreground mb-6">
                <span>Total</span><span>₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="space-y-2">
                <Button asChild className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" size="lg">
                  <Link to="/checkout">Proceed to Checkout</Link>
                </Button>
                <Button asChild variant="outline" className="w-full" size="lg">
                  <Link to="/products">Continue Shopping</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Cart;
