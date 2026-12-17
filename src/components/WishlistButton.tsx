import { forwardRef } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWishlist } from '@/hooks/useWishlist';
import { cn } from '@/lib/utils';

interface Props {
  productId: string;
  className?: string;
  variant?: 'overlay' | 'inline';
}

const WishlistButton = forwardRef<HTMLButtonElement, Props>(({ productId, className, variant = 'overlay' }, ref) => {
  const { isWishlisted, toggle } = useWishlist();
  const active = isWishlisted(productId);

  return (
    <Button
      ref={ref}
      type="button"
      variant={variant === 'overlay' ? 'secondary' : 'outline'}
      size="icon"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId); }}
      aria-label={active ? 'Remove from wishlist' : 'Add to wishlist'}
      className={cn(
        variant === 'overlay' && 'absolute top-2 left-2 h-9 w-9 rounded-full bg-background/90 text-foreground hover:bg-background hover:text-primary shadow-xs z-10',
        className,
      )}
    >
      <Heart className={cn('h-4 w-4', active && 'fill-destructive text-destructive')} />
    </Button>
  );
});

WishlistButton.displayName = 'WishlistButton';

export default WishlistButton;
