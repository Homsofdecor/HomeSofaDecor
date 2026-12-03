import { Button } from '@/components/ui/button';
import { Link } from '@/lib/router-compat';
import { ShoppingCart, Zap } from 'lucide-react';

interface Props {
  price: number;
  salePrice?: number | null;
  onAddToCart: () => void;
  onBuyNow: () => void;
  disabled?: boolean;
  /** Set for bespoke products (no fixed configuration) - replaces Add/Buy with a single quote CTA. */
  quoteHref?: string;
}

const MobileStickyBar = ({ price, salePrice, onAddToCart, onBuyNow, disabled, quoteHref }: Props) => {
  const display = salePrice || price;
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border p-3 flex items-center gap-2 lg:hidden shadow-2xl">
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{quoteHref ? 'From' : 'Price'}</span>
        <span className="text-lg font-bold text-secondary">₹{Number(display).toLocaleString('en-IN')}</span>
      </div>
      <div className="flex-1" />
      {quoteHref ? (
        <Button asChild className="bg-secondary text-secondary-foreground hover:bg-secondary/90 min-h-[44px] flex-1">
          <Link to={quoteHref}>Get a Custom Quote</Link>
        </Button>
      ) : (
        <>
          <Button onClick={onAddToCart} disabled={disabled} variant="outline" className="min-h-[44px]">
            <ShoppingCart className="h-4 w-4 mr-1" />Add
          </Button>
          <Button onClick={onBuyNow} disabled={disabled} className="bg-secondary text-secondary-foreground hover:bg-secondary/90 min-h-[44px]">
            <Zap className="h-4 w-4 mr-1" />Buy Now
          </Button>
        </>
      )}
    </div>
  );
};

export default MobileStickyBar;
