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

const PER_PAGE = 12;

interface ProductsProps {
  initialProducts?: any[];
  initialTotal?: number;
}

const Products = ({ initialProducts, initialTotal }: ProductsProps = {}) => {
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

  const { data, isLoading } = useQuery({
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
      const { data: products, count } = await query;
      return { products: products || [], total: count || 0 };
    },
    initialData:
      initialProducts && isDefaultView
        ? { products: initialProducts, total: initialTotal ?? initialProducts.length }
        : undefined,
  });

  const products = data?.products || [];
  const totalPages = Math.ceil((data?.total || 0) / PER_PAGE);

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

      <section className="py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">Shop</span>
          </nav>

          <div className="flex items-center justify-between mb-6">
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Our Collection</h1>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="name_az">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-8">
            <ProductFilters />

            <div className="flex-1">
              {isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map(p => <ProductCard key={p.id} product={p} />)}
                  </div>
                  {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>
                          {p}
                        </Button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground text-lg mb-4">No products found.</p>
                  <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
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
