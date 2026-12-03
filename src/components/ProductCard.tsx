import { Link } from '@/lib/router-compat';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, MessageSquareText } from 'lucide-react';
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

const ProductCard = React.memo(({ product }: ProductCardProps) => {
  const { addItem } = useCart();
  const isConfigured = isFixedConfiguration(product);
  const productHref = `/products/${product.slug}`;

  const handleAddToCart = () => {
    if (product.stock_status === 'out_of_stock') return;
    addItem({ id: product.id, name: product.name, price: product.price, sale_price: product.sale_price, thumbnail: product.thumbnail });
    toast.success('Added to cart!');
  };

  return (
    <Card className="group relative overflow-hidden hover:shadow-lg transition-all h-full flex flex-col">
      {/*
        The whole card used to be one <Link> wrapping the action buttons
        below, which put a <button> (and, for the quote CTA, a second <a>)
        inside an <a> - invalid HTML, and the reason those buttons needed
        stopPropagation() to work at all. The Link below now wraps only the
        non-interactive image/text area; the buttons are siblings, not
        descendants, of it.
      */}
      <Link to={productHref} className="flex flex-col flex-1">
        <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden relative">
          <OptimizedImage
            src={product.thumbnail || PLACEHOLDER_IMAGES.productDefault}
            fallback={PLACEHOLDER_IMAGES.productDefault}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className={`absolute top-2 right-2 text-xs font-semibold px-2 py-1 rounded ${
            product.stock_status === 'out_of_stock'
              ? 'bg-destructive text-destructive-foreground'
              : product.stock_status === 'pre_order'
                ? 'bg-amber-500 text-white'
                : 'bg-green-600 text-white'
          }`}>
            {product.stock_status === 'out_of_stock' ? 'Out of Stock' : product.stock_status === 'pre_order' ? 'Pre-Order' : 'In Stock'}
          </span>
        </div>
        <CardContent className="p-4 flex flex-col flex-1">
          <h3 className="font-heading font-semibold text-foreground mb-1 line-clamp-2">{product.name}</h3>
          {product.short_description && <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{plainDashes(product.short_description)}</p>}
          <div className="flex items-center gap-2 mb-3">
            {!isConfigured && <span className="text-xs text-muted-foreground">From</span>}
            {product.sale_price ? (
              <>
                <span className="text-destructive font-bold text-lg">₹{Number(product.sale_price).toLocaleString('en-IN')}</span>
                <span className="text-sm text-muted-foreground line-through">₹{Number(product.price).toLocaleString('en-IN')}</span>
              </>
            ) : (
              <span className="text-secondary font-bold text-lg">₹{Number(product.price).toLocaleString('en-IN')}</span>
            )}
          </div>
        </CardContent>
      </Link>
      {/* Wishlist (self-positioning, absolute top-2 left-2) and the action
          row sit outside the Link - real sibling controls, not nested
          interactive elements riding along inside it. */}
      <WishlistButton productId={product.id} />
      <div className="px-4 pb-4 flex gap-2">
        <Button asChild variant="outline" size="sm" className="flex-1 min-h-[40px] text-xs sm:text-sm">
          <Link to={productHref}>View Details</Link>
        </Button>
        {isConfigured ? (
          <Button size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 min-h-[40px] min-w-[40px]" onClick={handleAddToCart} disabled={product.stock_status === 'out_of_stock'} aria-label={`Add ${product.name} to cart`}>
            <ShoppingCart className="h-4 w-4" />
          </Button>
        ) : (
          <Button asChild size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 min-h-[40px] min-w-[40px]" aria-label={`Get a quote for ${product.name}`}>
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
