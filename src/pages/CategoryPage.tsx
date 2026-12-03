import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, ItemListSchema, CollectionPageSchema } from '@/components/SchemaMarkup';
import FaqSection from '@/components/FaqSection';
import { getCategoryFaqs } from '@/data/category-faqs';
import ProductCardSkeleton from '@/components/ProductCardSkeleton';
import { useParams, Link, useSearchParams } from '@/lib/router-compat';
import { useNavigate } from '@/lib/router-compat';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import ProductFilters from '@/components/ProductFilters';
import NotFound from '@/pages/NotFound';
import { plainDashes } from '@/lib/plain-punctuation';

const PER_PAGE = 12;

// Slug of shop category → matching /*-bengaluru buying-guide landing page.
// Rendered as a prominent link on the category page so the pair is
// mutually linked with descriptive anchor text.
const CATEGORY_GUIDE_LINKS: Record<string, { href: string; label: string }> = {
  'l-shape-sofas': {
    href: '/l-shape-sofa-bengaluru',
    label: 'Read our L-shape sofa buying guide for Bengaluru homes →',
  },
  'recliner-sofas': {
    href: '/recliner-sofa-bengaluru',
    label: 'Read our recliner sofa buying guide - manual vs powered, sizes, price →',
  },
};

function toParagraphs(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const explicit = trimmed.split(/\n\s*\n|\n/).map(s => s.trim()).filter(Boolean);
  if (explicit.length > 1) return explicit;
  const sentences = trimmed.match(/[^.!?]+[.!?]+(\s|$)/g)?.map(s => s.trim()).filter(Boolean) || [trimmed];
  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    chunks.push(sentences.slice(i, i + 2).join(' '));
  }
  return chunks;
}

interface CategoryPageProps {
  category?: any;
  initialProducts?: any[];
  initialTotal?: number;
  minPriceFromLoader?: number | null;
}

const CategoryPage = ({
  category: categoryFromLoader,
  initialProducts,
  initialTotal,
  minPriceFromLoader,
}: CategoryPageProps = {}) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const selectedMaterials = searchParams.getAll('material');
  const selectedSeating = searchParams.getAll('seating');
  const priceMin = searchParams.get('price_min');
  const priceMax = searchParams.get('price_max');

  const { data: fetchedCategory, isLoading: categoryFetching } = useQuery({
    queryKey: ['category', slug],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').eq('slug', slug!).maybeSingle();
      return data;
    },
    enabled: !categoryFromLoader && !!slug,
  });
  const category = categoryFromLoader ?? fetchedCategory;
  const categoryLoading = categoryFromLoader ? false : categoryFetching;

  // Handle stale category slugs via the redirect table.
  // Track whether the lookup has completed so we can distinguish
  // "still checking" from "confirmed missing" and render a real 404.
  const [redirectChecked, setRedirectChecked] = useState(false);
  useEffect(() => {
    setRedirectChecked(false);
  }, [slug]);
  useEffect(() => {
    if (!slug || categoryLoading || category) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('slug_redirects')
        .select('new_slug')
        .eq('entity_type', 'category')
        .eq('old_slug', slug)
        .maybeSingle();
      if (cancelled) return;
      if (data?.new_slug) {
        navigate(`/category/${data.new_slug}`, { replace: true });
      } else {
        setRedirectChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, categoryLoading, category, navigate]);


  // Cheapest active product in this category - powers the SEO title "Price from ₹X"
  const { data: fetchedMinPrice } = useQuery({
    queryKey: ['category-min-price', category?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('products')
        .select('price,sale_price')
        .eq('category_id', category!.id)
        .eq('is_active', true);
      const prices = (data || [])
        .map(p => Number(p.sale_price ?? p.price))
        .filter(n => n > 0);
      return prices.length ? Math.min(...prices) : null;
    },
    enabled: minPriceFromLoader === undefined && !!category?.id,
  });
  const minPrice = minPriceFromLoader !== undefined ? minPriceFromLoader : fetchedMinPrice;

  const isDefaultView =
    sort === 'newest' &&
    page === 1 &&
    selectedMaterials.length === 0 &&
    selectedSeating.length === 0 &&
    !priceMin &&
    !priceMax;

  const { data, isLoading } = useQuery({
    queryKey: ['category-products', category?.id, sort, page, selectedMaterials, selectedSeating, priceMin, priceMax],
    queryFn: async () => {
      let query = supabase.from('products').select('*', { count: 'exact' }).eq('category_id', category!.id).eq('is_active', true);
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
    enabled: !!category?.id,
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

  // Confirmed 404: category doesn't exist and no redirect matched.
  // Placed after all hooks to preserve hook order.
  if (!categoryLoading && !category && redirectChecked) {
    return <NotFound />;
  }

  const slugName = (slug || '')
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const catName = category?.name || slugName || 'Products';
  const pricePart = minPrice ? ` from ₹${minPrice.toLocaleString('en-IN')}` : '';
  const title = plainDashes(category?.meta_title) || `${catName} in Bangalore${pricePart} | HomSofaDecor`.slice(0, 65);
  const desc = plainDashes(category?.meta_description) || `Buy custom ${catName.toLowerCase()} in Bangalore made in our HBR Layout workshop.${minPrice ? ` Starting ₹${minPrice.toLocaleString('en-IN')}.` : ''} Factory pricing, 5-year frame warranty, free Bengaluru delivery.`.slice(0, 158);
  const categoryFaqs = getCategoryFaqs(slug);
  const guideLink = slug ? CATEGORY_GUIDE_LINKS[slug] : undefined;
  const intro = category?.description
    ? toParagraphs(plainDashes(category.description))[0]
    : `${catName} are a core category at Homsofadecor, custom-made in our HBR Layout workshop in Bengaluru. Choose your fabric, colour, and size. Prices start at Rs. 12,000 with delivery and installation across the city.`;

  return (
    <>
      <SEOHead title={title} description={desc} canonicalPath={`/category/${slug}`} keywords={`${catName.toLowerCase()} bangalore, buy ${catName.toLowerCase()} online, ${catName.toLowerCase()} bengaluru, custom ${catName.toLowerCase()}, homsofadecor hbr layout`} />
      <CollectionPageSchema name={catName} description={desc} url={`/category/${slug}`} />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Shop', url: '/products' }, { name: category?.name || slugName || 'Category', url: `/category/${slug}` }]} />
      {products.length > 0 && (
        <ItemListSchema items={products.map((p: any) => ({
          name: p.name,
          url: `/products/${p.slug}`,
          image: p.thumbnail || undefined,
          price: p.price,
          salePrice: p.sale_price,
          inStock: p.stock_status !== 'out_of_stock',
        }))} />
      )}

      <section className="py-8">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/products" className="hover:text-foreground">Shop</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">{category?.name || 'Category'}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">{`What Are the Best ${catName} to Buy in Bengaluru?`}</h1>
              <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-muted-foreground">{intro}</p>
              {category?.description && (
                <div className="mt-3 sm:mt-4 max-w-3xl space-y-3 sm:space-y-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {toParagraphs(plainDashes(category.description)).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              {guideLink && (
                <div className="mt-4 max-w-3xl">
                  <Link
                    to={guideLink.href}
                    className="inline-block text-sm sm:text-base font-semibold text-secondary hover:underline"
                  >
                    {guideLink.label}
                  </Link>
                </div>
              )}
            </div>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="name_az">Name A-Z</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
            <ProductFilters hideCategoryFilter />
            <div className="flex-1 min-w-0">
              {categoryLoading || isLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
                </div>
              ) : products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map(p => <ProductCard key={p.id} product={p} />)}
                  </div>
                  {totalPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm" onClick={() => setPage(p)}>{p}</Button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <p className="text-muted-foreground text-lg mb-4">No products found in this category.</p>
                  <Button variant="outline" onClick={clearFilters}>Clear Filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <FaqSection
        faqs={categoryFaqs}
        title={`${catName} - Frequently Asked Questions`}
        eyebrow="Buying Guide"
        className="bg-muted/30"
      />
    </>
  );
};

export default CategoryPage;
