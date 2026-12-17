import { Link } from '@/lib/router-compat';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, MessageSquareText, ArrowUpRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import React from 'react';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import WishlistButton from '@/components/WishlistButton';
import { isFixedConfiguration } from '@/lib/product-specs';
import { plainDashes } from '@/lib/plain-punctuation';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    sale_price?: number | null;
    thumbnail?: string | null;
    short_description?: string | null;
    stock_status: string;
    dimensions?: string | null;
  };
}

const stockBadge = (status: string) => {
  if (status === 'out_of_stock') return { label: 'Out of Stock', cls: 'bg-destructive text-destructive-foreground' };
  if (status === 'pre_order') return { label: 'Pre-Order', cls: 'bg-amber-500 text-white' };
  return { label: 'In Stock', cls: 'bg-background/90 text-primary border border-border/70' };
};

const ProductCard = React.memo(({ product }: ProductCardProps) => {
  const { addItem } = useCart();
  const isConfigured = isFixedConfiguration(product);
  const productHref = `/products/${product.slug}`;
  const badge = stockBadge(product.stock_status);
  const hasDiscount = Boolean(product.sale_price && Number(product.sale_price) < Number(product.price));

  const handleAddToCart = () => {
    if (product.stock_status === 'out_of_stock') return;
    addItem({ id: product.id, name: product.name, price: product.price, sale_price: product.sale_price, thumbnail: product.thumbnail });
    toast.success('Added to cart!');
  };

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden rounded-[20px] border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-secondary/35 hover:shadow-[0_26px_50px_-28px_rgba(24,46,36,0.5)]">
      {/*
        The Link wraps only the non-interactive image/text area; the wishlist
        and action buttons are siblings, not descendants, of it.
      */}
      <Link to={productHref} className="flex flex-col flex-1">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <OptimizedImage
            src={product.thumbnail || PLACEHOLDER_IMAGES.productDefault}
            fallback={PLACEHOLDER_IMAGES.productDefault}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <span className={`absolute left-3 top-3 z-10 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider shadow-sm backdrop-blur-sm ${badge.cls}`}>
            {badge.label}
          </span>
        </div>
        <CardContent className="flex flex-1 flex-col px-4 pb-2 pt-4 sm:px-5">
          <h3 className="font-heading text-[15px] sm:text-base font-semibold leading-snug text-foreground line-clamp-2 transition-colors group-hover:text-primary">
            {product.name}
          </h3>
          {product.short_description && (
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-muted-foreground line-clamp-2">
              {plainDashes(product.short_description)}
            </p>
          )}
          <div className="mt-auto pt-3 flex items-baseline flex-wrap gap-x-2 gap-y-0.5">
            {!isConfigured && <span className="text-[10px] uppercase tracking-wider text-muted-foreground">From</span>}
            {hasDiscount ? (
              <>
                <span className="text-secondary font-bold text-lg leading-none">₹{Number(product.sale_price).toLocaleString('en-IN')}</span>
                <span className="text-xs text-muted-foreground line-through">₹{Number(product.price).toLocaleString('en-IN')}</span>
              </>
            ) : (
              <span className="text-foreground font-bold text-lg leading-none">₹{Number(product.price).toLocaleString('en-IN')}</span>
            )}
          </div>
        </CardContent>
      </Link>
      {/* Wishlist (self-positioning, absolute top-2 left-2) and the action
          row sit outside the Link - real sibling controls. */}
      <WishlistButton productId={product.id} />
      <div className="flex gap-2 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="flex-1 min-w-0 h-9 min-h-[36px] sm:min-h-[40px] px-2 sm:px-4 rounded-full text-[11px] sm:text-[13px] font-medium gap-1 border-border/80 hover:bg-primary hover:text-primary-foreground hover:border-primary"
        >
          <Link to={productHref}>
            View Details
            <ArrowUpRight className="hidden sm:block h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
        {isConfigured ? (
          <Button
            size="sm"
            className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 h-9 min-h-[36px] sm:min-h-[40px] w-9 sm:w-auto min-w-[36px] sm:min-w-[40px] px-0 sm:px-3 shrink-0 shadow-sm"
            onClick={handleAddToCart}
            disabled={product.stock_status === 'out_of_stock'}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            asChild
            size="sm"
            className="rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 h-9 min-h-[36px] sm:min-h-[40px] w-9 sm:w-auto min-w-[36px] sm:min-w-[40px] px-0 sm:px-3 shrink-0 shadow-sm"
            aria-label={`Get a quote for ${product.name}`}
          >
            <Link to={`/request-quote?product=${encodeURIComponent(product.name)}`}>
              <MessageSquareText className="h-4 w-4" />
            </Link>
          </Button>
        )}
      </div>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
