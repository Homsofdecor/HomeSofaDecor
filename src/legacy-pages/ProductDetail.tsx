import SEOHead from '@/components/SEOHead';
import { ProductSchema, BreadcrumbSchema } from '@/components/SchemaMarkup';
import FaqSection from '@/components/FaqSection';
import { Link, useNavigate, useParams } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useCart } from '@/contexts/CartContext';
import { ShoppingCart, ChevronRight, Minus, Plus, Share2, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import WishlistButton from '@/components/WishlistButton';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import EmiCalculator from '@/components/product/EmiCalculator';
import PincodeChecker from '@/components/product/PincodeChecker';
import MobileStickyBar from '@/components/product/MobileStickyBar';
import RecentlyViewed from '@/components/product/RecentlyViewed';
import ProductReviews from '@/components/product/ProductReviews';
import ProductQA from '@/components/product/ProductQA';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { sanitizeHtml } from '@/lib/sanitize-html';
import { realSpec, isFixedConfiguration } from '@/lib/product-specs';
import { track } from '@/lib/analytics';
import { PHONE_PRIMARY_WA } from '@/config/business';
import { plainDashes } from '@/lib/plain-punctuation';

function formatDescription(input: string): string {
  const text = (input ?? '').trim();
  if (!text) return '';
  // If it already contains block-level HTML, render as-is.
  if (/<(p|ul|ol|li|h[1-6]|div|br|table|blockquote)\b/i.test(text)) return text;

  const escape = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Prefer explicit line breaks.
  let chunks = text.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
  if (chunks.length === 1) {
    const single = chunks[0].split(/\n+/).map(s => s.trim()).filter(Boolean);
    if (single.length > 1) chunks = single;
  }
  // Fall back to sentence-based chunking (~2 sentences per paragraph).
  if (chunks.length === 1) {
    const sentences = chunks[0].match(/[^.!?]+[.!?]+(?:\s|$)/g)?.map(s => s.trim()).filter(Boolean) ?? [chunks[0]];
    const grouped: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) {
      grouped.push(sentences.slice(i, i + 2).join(' '));
    }
    chunks = grouped;
  }
  return chunks.map(c => `<p>${escape(c)}</p>`).join('');
}

const compactText = (value?: string | null) =>
  plainDashes((value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());

const trimMeta = (value: string, max: number) => {
  const text = compactText(value);
  if (text.length <= max) return text;
  const sliced = text.slice(0, max - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${sliced.slice(0, lastSpace > 45 ? lastSpace : max - 1).trim()}…`;
};

const joinMetaTitle = (parts: string[], max = 60) => {
  const clean = parts.map(compactText).filter(Boolean);
  const accepted: string[] = [];
  for (const part of clean) {
    const next = [...accepted, part].join(' | ');
    if (next.length <= max) accepted.push(part);
  }
  if (accepted.length) return accepted.join(' | ');
  return trimMeta(clean[0] || 'HomSofaDecor', max);
};

const buildProductSeo = (product: any, category: { name: string; slug: string } | null) => {
  const price = Number(product.sale_price || product.price || 0);
  const priceText = price ? ` from ₹${price.toLocaleString('en-IN')}` : '';
  const material = compactText(product.material);
  const categoryName = compactText(category?.name) || 'Custom Sofa';
  const productName = compactText(product.name);
  const materialPhrase = material ? `${material} ` : '';
  const titleBase = compactText(product.meta_title || productName);
  const descriptionBase = compactText(product.meta_description);
  const generatedDescription =
    `Buy ${productName}${priceText} at HomSofaDecor, HBR Layout Bengaluru. ${material ? `${material} finish, ` : ''}${categoryName.toLowerCase()} made for Bengaluru homes with showroom consultation, WhatsApp support and delivery options.`;
  const enrichedDescription = descriptionBase
    ? `${descriptionBase}${material && !descriptionBase.toLowerCase().includes(material.toLowerCase()) ? ` Material: ${material}.` : ''}${!/bengaluru|bangalore/i.test(descriptionBase) ? ' Available in Bengaluru from HomSofaDecor HBR Layout.' : ''}`
    : generatedDescription;
  const title = material
    ? joinMetaTitle([productName, `${material} Sofa Bengaluru`, 'HomSofaDecor'])
    : product.meta_title
      ? joinMetaTitle([titleBase, !/bengaluru|bangalore/i.test(titleBase) ? 'Bengaluru' : '', 'HomSofaDecor'])
      : joinMetaTitle([productName, `${categoryName} in Bengaluru`, 'HomSofaDecor']);
  const description = trimMeta(
    enrichedDescription,
    152
  );
  const keywords =
    product.meta_keywords ||
    [
      productName,
      material && `${material} sofa Bengaluru`,
      `${categoryName} Bengaluru`,
      `buy ${productName} Bangalore`,
      'HomSofaDecor HBR Layout',
    ]
      .filter(Boolean)
      .join(', ');

  return { title, description, keywords };
};

const ProductDetail = ({ product: productFromLoader }: { product?: any } = {}) => {
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const { data: fetchedProduct, isLoading: isProductLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*, categories(name, slug)').eq('slug', slug!).eq('is_active', true).maybeSingle();
      return data;
    },
    enabled: !productFromLoader && !!slug,
  });
  const product = productFromLoader ?? fetchedProduct;
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const { add: addRecentlyViewed } = useRecentlyViewed();

  const { data: relatedProducts } = useQuery({
    queryKey: ['related-products', product?.category_id, product?.id],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').eq('category_id', product.category_id).neq('id', product.id).eq('is_active', true).limit(4);
      return data || [];
    },
    enabled: !!product?.category_id,
  });

  const { data: reviewStats } = useQuery({
    queryKey: ['product-review-stats', product?.id],
    queryFn: async () => {
      const { data } = await supabase.from('product_reviews').select('rating').eq('product_id', product.id).eq('is_approved', true);
      const reviews = data || [];
      const count = reviews.length;
      const avg = count > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
      return { count, avg };
    },
    enabled: !!product?.id,
  });

  // Track in recently viewed
  useEffect(() => {
    if (!product) return;
    addRecentlyViewed({
      id: product.id, slug: product.slug, name: product.name,
      thumbnail: product.thumbnail, price: Number(product.price),
      sale_price: product.sale_price ? Number(product.sale_price) : null,
      stock_status: product.stock_status,
    });
    // view_item was defined in src/lib/analytics.ts but never actually
    // called anywhere - product views were invisible to GA4/Meta despite
    // the plumbing already existing for it.
    track.viewItem({ id: product.id, name: product.name, price: Number(product.sale_price || product.price) });
  }, [product?.id]);

  if (isProductLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading product...</div>;
  if (!product) return (
    <div className="container mx-auto px-4 py-20 text-center">
      <p className="text-lg text-muted-foreground">Product not found.</p>
      <Button asChild variant="outline" className="mt-4"><Link to="/products">Back to Shop</Link></Button>
    </div>
  );


  const images = product.images?.length ? product.images as string[] : product.thumbnail ? [product.thumbnail] : [];
  const category = product.categories as { name: string; slug: string } | null;
  const productSeo = buildProductSeo(product, category);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addItem({ id: product.id, name: product.name, price: product.price, sale_price: product.sale_price, thumbnail: product.thumbnail });
    }
    toast.success(`Added ${quantity} item(s) to cart!`);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/checkout');
  };

  const shareUrl = typeof window !== 'undefined'
    ? window.location.href
    : `https://homsofadecor.com/products/${product.slug}`;

  const isConfigured = isFixedConfiguration(product);
  const skuText = realSpec(product.sku);
  const whatsappMsg = encodeURIComponent(`Hi, I'm interested in ${product.name}${skuText ? ` (SKU: ${skuText})` : ''}. Can you share more details? ${shareUrl}`);
  const quoteHref = `/request-quote?product=${encodeURIComponent(product.name)}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success('Link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const specs = [
    { label: 'Material', value: realSpec(product.material) },
    { label: 'Dimensions', value: realSpec(product.dimensions) },
    { label: 'Color', value: realSpec(product.color) },
    { label: 'Seating Capacity', value: realSpec(product.seating_capacity) },
    { label: 'Weight', value: realSpec(product.weight) },
    { label: 'Warranty', value: realSpec(product.warranty) },
    { label: 'SKU', value: skuText },
  ].filter(s => s.value);

  const breadcrumbItems = [
    { name: 'Home', url: '/' },
    { name: 'Shop', url: '/products' },
    ...(category ? [{ name: category.name, url: `/category/${category.slug}` }] : []),
    { name: product.name, url: `/products/${product.slug}` },
  ];

  return (
    <>
      <SEOHead
        title={productSeo.title}
        description={productSeo.description}
        keywords={productSeo.keywords}
        canonicalPath={`/products/${product.slug}`}
        ogImage={images[0] || undefined}
        ogType="product"
      />
      <ProductSchema
        name={product.name}
        description={plainDashes(product.description || product.short_description || product.meta_description || product.name)}
        image={images}
        sku={skuText || undefined}
        price={product.price}
        salePrice={product.sale_price}
        inStock={product.stock_status !== 'out_of_stock'}
        stockStatus={product.stock_status}
        material={realSpec(product.material) || undefined}
        color={realSpec(product.color) || undefined}
        dimensions={realSpec(product.dimensions) || undefined}
        url={shareUrl}
        aggregateRating={reviewStats && reviewStats.count > 0 ? { ratingValue: reviewStats.avg, reviewCount: reviewStats.count } : undefined}
      />
      <BreadcrumbSchema items={breadcrumbItems} />

      <section className="py-6 sm:py-8 pb-24 lg:pb-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/products" className="hover:text-foreground">Shop</Link>
            {category && (
              <>
                <ChevronRight className="h-3 w-3" />
                <Link to={`/category/${category.slug}`} className="hover:text-foreground">{category.name}</Link>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
            {/* Images - 60% */}
            <div className="lg:col-span-3 min-w-0">
              <Dialog>
                <DialogTrigger asChild>
                  <div className="aspect-square bg-muted rounded-2xl border border-border/60 overflow-hidden cursor-zoom-in relative shadow-[0_26px_60px_-42px_rgba(24,46,36,0.55)]">
                    {images.length > 0 ? (
                      <OptimizedImage src={images[selectedImage]} fallback={PLACEHOLDER_IMAGES.productDefault} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <OptimizedImage src={PLACEHOLDER_IMAGES.productDefault} alt={product.name} className="w-full h-full object-cover" />
                    )}
                    <WishlistButton productId={product.id} />
                  </div>
                </DialogTrigger>
                <DialogContent className="max-w-4xl p-0">
                  <OptimizedImage src={images[selectedImage] || PLACEHOLDER_IMAGES.productDefault} fallback={PLACEHOLDER_IMAGES.productDefault} alt={product.name} className="w-full h-auto" />
                </DialogContent>
              </Dialog>
              {images.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)} aria-label={`View image ${i + 1}`} className={`w-20 h-20 rounded-lg border-2 overflow-hidden shrink-0 transition-all ${i === selectedImage ? 'border-secondary ring-2 ring-secondary/25' : 'border-border/70 opacity-80 hover:opacity-100'}`}>
                      <OptimizedImage src={img} fallback={PLACEHOLDER_IMAGES.productDefault} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details - 40% */}
            <div className="lg:col-span-2 min-w-0">
              {category && <Link to={`/category/${category.slug}`} className="text-sm text-secondary font-medium hover:underline">{category.name}</Link>}
              <h1 className="font-heading text-3xl md:text-[34px] font-semibold leading-tight text-foreground mt-1 mb-4">{product.name}</h1>

              <div className="flex items-baseline gap-3 mb-1">
                {product.sale_price ? (
                  <>
                    <span className="text-3xl font-bold text-secondary">₹{Number(product.sale_price).toLocaleString('en-IN')}</span>
                    <span className="text-xl text-muted-foreground line-through">₹{Number(product.price).toLocaleString('en-IN')}</span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-secondary">₹{Number(product.price).toLocaleString('en-IN')}</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                {isConfigured
                  ? 'This configuration, ready to order.'
                  : 'Starting price - built to your size and fabric; we confirm the final price on your quote.'}
              </p>

              {product.short_description && (
                <div
                  className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-4 space-y-2
                    [&_p]:my-0"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(formatDescription(plainDashes(product.short_description))) }}
                />
              )}

              {/* Specs table */}
              {specs.length > 0 && (
                <div className="border border-border/70 rounded-xl mb-4 overflow-hidden">
                  {specs.map((s, i) => (
                    <div key={s.label} className={`flex justify-between px-4 py-2.5 text-sm ${i % 2 === 0 ? 'bg-muted/50' : ''}`}>
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="text-foreground font-medium">{s.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Stock badge */}
              <div className="mb-4">
                <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${
                  product.stock_status === 'out_of_stock' ? 'bg-destructive/10 text-destructive' 
                  : product.stock_status === 'pre_order' ? 'bg-amber-100 text-amber-700'
                  : 'bg-primary/10 text-primary'
                }`}>
                  {product.stock_status === 'out_of_stock' ? 'Out of Stock' : product.stock_status === 'pre_order' ? 'Pre-Order' : 'In Stock'}
                </span>
              </div>

              {/* EMI + Pincode */}
              <EmiCalculator price={Number(product.sale_price || product.price)} />
              <PincodeChecker />

              {/* Quantity - only meaningful once a fixed configuration is being bought */}
              {isConfigured && (
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-sm text-muted-foreground">Qty:</span>
                  <div className="flex items-center border border-border/70 rounded-lg">
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus className="h-4 w-4" /></Button>
                    <span className="w-10 text-center font-medium">{quantity}</span>
                    <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setQuantity(q => Math.min(10, q + 1))}><Plus className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-2 mb-6">
                {isConfigured ? (
                  <>
                    <Button onClick={handleAddToCart} size="lg" className="w-full h-12 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold shadow-sm" disabled={product.stock_status === 'out_of_stock'}>
                      <ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart
                    </Button>
                    <Button onClick={handleBuyNow} size="lg" variant="outline" className="w-full h-12 rounded-full" disabled={product.stock_status === 'out_of_stock'}>
                      Buy Now
                    </Button>
                  </>
                ) : (
                  <Button asChild size="lg" className="w-full h-12 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold shadow-sm">
                    <Link to={quoteHref}>Get a Custom Quote</Link>
                  </Button>
                )}
                <Button asChild variant="outline" size="lg" className="w-full h-12 rounded-full bg-[#1FA855] text-white border-[#1FA855] hover:bg-[#179149] hover:text-white hover:border-[#179149] font-semibold">
                  <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${whatsappMsg}`} target="_blank" rel="noopener noreferrer">
                    Enquire on WhatsApp
                  </a>
                </Button>
              </div>

              {/* Share */}
              <div className="flex items-center gap-2 text-sm">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <a href={`https://wa.me/?text=${encodeURIComponent(product.name + ' ' + shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">WhatsApp</a>
                <span className="text-border">·</span>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">Facebook</a>
                <span className="text-border">·</span>
                <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(product.name)}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-foreground">Twitter</a>
                <span className="text-border">·</span>
                <button onClick={copyLink} className="text-muted-foreground hover:text-foreground flex items-center gap-1">
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} {copied ? 'Copied' : 'Copy Link'}
                </button>
              </div>
            </div>
          </div>

          {/* Below fold */}
          {product.description && (
            <div className="mt-12 border-t border-border pt-8">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-foreground mb-4">Description</h2>
              <div
                className="prose prose-neutral max-w-none text-muted-foreground text-sm sm:text-base
                  prose-p:my-4 prose-p:leading-relaxed
                  prose-headings:font-heading prose-headings:text-foreground
                  prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-8 prose-h3:mb-3
                  prose-ul:my-4 prose-ul:pl-6 prose-ul:list-disc
                  prose-li:my-1.5 prose-li:marker:text-primary
                  prose-strong:text-foreground"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(formatDescription(plainDashes(product.description))) }}
              />
            </div>
          )}

          {/* Related Products */}
          {relatedProducts && relatedProducts.length > 0 && (
            <div className="mt-12 border-t border-border pt-8">
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-foreground mb-6">Related Products</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {relatedProducts.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div className="mt-12 border-t border-border pt-8">
            <ProductReviews productId={product.id} />
          </div>

          {/* Q&A */}
          <div className="mt-12 border-t border-border pt-8">
            <ProductQA productId={product.id} />
          </div>

          {/* Recently Viewed */}
          <RecentlyViewed excludeId={product.id} />
        </div>
      </section>

      <FaqSection
        faqs={[
          {
            q: `What is the seat material of ${product.name}?`,
            a: `${product.name} is upholstered in ${product.material || 'premium fabric'}${product.color ? ` with a ${product.color.toLowerCase()} finish` : ''}. The frame is kiln-dried hardwood and the seat uses high-density foam for long-term comfort. You can swap the fabric or colour at the time of order in our HBR Layout showroom.`,
          },
          {
            q: `Can I customise the fabric or colour of ${product.name}?`,
            a: `Yes. Every Homsofadecor sofa, including ${product.name}, can be ordered in your choice of fabric, leather, or colour. Bring a swatch or pick from 200+ samples at our HBR Layout showroom in Bengaluru. We then build the sofa to your exact specification, in 15 to 25 working days.`,
          },
          {
            q: `What are the dimensions and how much space does ${product.name} need?`,
            a: `${product.name}${realSpec(product.dimensions) ? ` measures ${realSpec(product.dimensions)}. ` : ' is built to your chosen size - there is no fixed measurement until you order. '}Allow at least 30 cm of clearance on each side and 90 cm of walking space in front. Our team can confirm exact placement against your room measurements before you order.`,
          },
          {
            q: `Does ${product.name} come with a warranty?`,
            a: `Yes. Homsofadecor offers a 5-year structural warranty on the wooden frame and a 1-year warranty on upholstery workmanship on ${product.name}. Fabric and leather are covered by the manufacturer terms of the specific material chosen. Damage from misuse, water, or pets is not covered.`,
          },
          {
            q: `How is delivery and installation of ${product.name} handled in Bengaluru?`,
            a: `${product.name} is delivered and installed across Bengaluru by the Homsofadecor team. We carry the sofa into your home, place it in your chosen spot, remove all packaging, and confirm you are satisfied before leaving. Outside Bengaluru, transport-only delivery is available.`,
          },
        ]}
        title={`${product.name} - Frequently Asked Questions`}
        eyebrow="Product FAQ"
      />

      {/* Mobile sticky add-to-cart */}
      <MobileStickyBar
        price={Number(product.price)}
        salePrice={product.sale_price ? Number(product.sale_price) : null}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        disabled={product.stock_status === 'out_of_stock'}
        quoteHref={isConfigured ? undefined : quoteHref}
      />
    </>
  );
};

export default ProductDetail;
