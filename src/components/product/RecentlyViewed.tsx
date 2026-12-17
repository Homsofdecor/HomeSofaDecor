import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { Link } from '@/lib/router-compat';
import { useEffect, useState } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const RecentlyViewed = ({ excludeId }: { excludeId?: string }) => {
  const { items } = useRecentlyViewed();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  const filtered = items.filter(i => i.id !== excludeId);
  if (filtered.length === 0) return null;

  return (
    <div className="mt-12 border-t border-border pt-8">
      <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Recently Viewed</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {filtered.slice(0, 6).map(p => (
          <Link key={p.id} to={`/products/${p.slug}`} className="group">
            <div className="aspect-square bg-muted rounded-lg overflow-hidden">
              <OptimizedImage src={p.thumbnail || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
            </div>
            <p className="text-xs text-foreground mt-2 line-clamp-2">{p.name}</p>
            <p className="text-sm text-secondary font-semibold mt-0.5">₹{Number(p.sale_price || p.price).toLocaleString('en-IN')}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default RecentlyViewed;
