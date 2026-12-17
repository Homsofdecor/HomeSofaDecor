import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, ItemListSchema } from '@/components/SchemaMarkup';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link, useSearchParams } from '@/lib/router-compat';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import FaqSection from '@/components/FaqSection';
import { shopFaqs } from '@/data/shop-faqs';
import { withTimeout } from '@/lib/with-timeout';
import { useEffect, useState } from 'react';

const PER_PAGE = 12;

interface ProductsProps {
  initialProducts?: any[];
  initialTotal?: number;
}

const Products = ({ initialProducts, initialTotal }: ProductsProps = {}) => {
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const selectedCategories = searchParams.getAll('category');
  const selectedMaterials = searchParams.getAll('material');
  const selectedSeating = searchParams.getAll('seating');
  const priceMin = searchParams.get('price_min');
  const priceMax = searchParams.get('price_max');

  const isDefaultView =
    sort === 'newest' &&
    page === 1 &&
    selectedCategories.length === 0 &&
    selectedMaterials.length === 0 &&
    selectedSeating.length === 0 &&
    !priceMin &&
    !priceMax;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['products-listing', sort, page, selectedCategories, selectedMaterials, selectedSeating, priceMin, priceMax],
    queryFn: async () => {
      let query = supabase.from('products').select('*', { count: 'exact' }).eq('is_active', true);
      if (selectedCategories.length > 0) query = query.in('category_id', selectedCategories);
      if (selectedMaterials.length > 0) query = query.in('material', selectedMaterials);
      if (selectedSeating.length > 0) query = query.in('seating_capacity', selectedSeating);
      if (priceMin) query = query.gte('price', Number(priceMin));
      if (priceMax) query = query.lte('price', Number(priceMax));
      if (sort === 'price_low') query = query.order('price', { ascending: true });
      else if (sort === 'price_high') query = query.order('price', { ascending: false });
      else if (sort === 'name_az') query = query.order('name', { ascending: true });
      else query = query.order('created_at', { ascending: false });
      query = query.range((page - 1) * PER_PAGE, page * PER_PAGE - 1);
      const { data: products, count } = await withTimeout(
        query,
        10000,
        'The product catalogue took too long to respond.',
      );
      return { products: products || [], total: count || 0 };
    },
    initialData:
      initialProducts && isDefaultView
        ? { products: initialProducts, total: initialTotal ?? initialProducts.length }
        : undefined,
  });

  const products = data?.products || [];
  const totalPages = Math.ceil((data?.total || 0) / PER_PAGE);

  useEffect(() => {
    if (!isLoading) {
      setLoadTimedOut(false);
      return;
    }
    const timeout = setTimeout(() => setLoadTimedOut(true), 9000);
    return () => clearTimeout(timeout);
  }, [isLoading]);

  const setSort = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('sort', value);
    next.delete('page');
    setSearchParams(next);
  };

  const setPage = (p: number) => {
    const next = new URLSearchParams(searchParams);
    if (p <= 1) next.delete('page'); else next.set('page', String(p));
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <>
      <SEOHead
        title="Buy Sofa Sets Online in Bangalore | HomSofaDecor Shop"
        description="Shop custom sofas, L-shape, recliners, wooden sofa sets & sofa-cum-beds in Bangalore. Factory pricing, 5-year frame warranty, free HBR Layout delivery."
        keywords="buy sofa online bangalore, sofa sets bengaluru, l shape sofa, recliner sofa bangalore, wooden sofa set, sofa cum bed, custom sofa manufacturer"
        canonicalPath="/products"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Shop', url: '/products' }]} />
      {products.length > 0 && (
        <ItemListSchema
          items={products.map((p: any) => ({
            name: p.name,
            url: `/products/${p.slug}`,
            image: p.thumbnail || undefined,
            price: p.price,
            salePrice: p.sale_price,
            inStock: p.stock_status !== 'out_of_stock',
          }))}
        />
      )}

      <section className="relative overflow-hidden bg-[hsl(36_28%_95%)] border-b border-border/70">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-secondary/10 blur-3xl" aria-hidden="true" />
        <div className="container mx-auto px-4 py-8 md:py-12 relative">
          <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-5">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-foreground font-medium">Shop</span>
          </nav>
          <span className="inline-flex items-center gap-3 text-secondary font-semibold tracking-[0.22em] text-[11px] uppercase mb-3">
            <span className="h-px w-7 bg-secondary/60" aria-hidden="true" />
            The Collection
          </span>
          <h1 className="font-heading text-3xl md:text-5xl font-semibold text-foreground mb-3">Our Collection</h1>
          <p className="text-muted-foreground max-w-2xl leading-relaxed">
            Custom-made sofas and furniture crafted in our HBR Layout workshop - choose your fabric, finish and size.
          </p>
        </div>
      </section>

      <section className="py-8 md:py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <p className="text-sm text-muted-foreground">
              {data?.total !== undefined ? `${data.total} ${data.total === 1 ? 'product' : 'products'}` : 'Browse our handmade sofas'}
            </p>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full sm:w-52 rounded-full bg-card"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="name_az">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            <ProductFilters />

            <div className="flex-1 min-w-0">
              {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 xl:gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : isError || loadTimedOut ? (
                <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
                  <p className="font-heading text-xl font-semibold text-foreground">We couldn’t load the collection.</p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Please try again in a moment. Your filters and shopping cart are still safe.</p>
                  <Button variant="outline" onClick={() => refetch()} className="mt-5 rounded-full">Try again</Button>
                </div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 xl:gap-6">
                    {products.map(p => <ProductCard key={p.id} product={p} />)}
                  </div>
                  {totalPages > 1 && (
                    <div className="flex flex-wrap justify-center gap-2 mt-10">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)} className="rounded-full min-w-9">
                          {p}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20 rounded-2xl border border-dashed border-border bg-card/50">
                  <p className="text-muted-foreground text-lg mb-4">No products found.</p>
                  <Button variant="outline" onClick={clearFilters} className="rounded-full">Clear Filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        eyebrow="Buying at Homsofadecor"
        title="Sofa Shop FAQs"
        faqs={shopFaqs}
        className="bg-muted/30"
      />
    </>
  );
};

export default Products;
