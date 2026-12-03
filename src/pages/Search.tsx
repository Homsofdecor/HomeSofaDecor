import { useSearchParams, Link } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import SEOHead from '@/components/SEOHead';
import ProductCard from '@/components/ProductCard';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import { ChevronRight } from 'lucide-react';

const Search = () => {
  const [params] = useSearchParams();
  const q = params.get('q')?.trim() || '';

  const { data: products, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: async () => {
      if (!q) return [];
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .or(`name.ilike.%${q}%,short_description.ilike.%${q}%,material.ilike.%${q}%`)
        .limit(48);
      return data || [];
    },
    enabled: !!q,
  });

  return (
    <>
      <SEOHead
        title={q ? `Search: ${q} | HOMSOFADECOR` : 'Search Sofas & Furniture | HOMSOFADECOR'}
        description={
          q
            ? `Search results for "${q}" in HOMSOFADECOR custom sofas, recliners, and furniture.`
            : "Search HOMSOFADECOR's custom sofas, recliners, sofa-cum-beds, and furniture catalog."
        }
        noIndex
      />
      <section className="py-8">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Search</span>
          </nav>
          <h1 className="font-heading text-3xl font-bold text-foreground mb-2">Search Results</h1>
          <p className="text-muted-foreground mb-8">{q ? <>Showing results for <strong>"{q}"</strong></> : 'Type a search term to begin'}</p>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products && products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : q ? (
            <p className="text-muted-foreground py-12 text-center">No products found. Try a different search term.</p>
          ) : null}
        </div>
      </section>
    </>
  );
};

export default Search;
