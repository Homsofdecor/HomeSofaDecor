import SEOHead from '@/components/SEOHead';
import { FurnitureStoreSchema, WebSiteSchema, BreadcrumbSchema } from '@/components/SchemaMarkup';
import FaqSection from '@/components/FaqSection';
import { homepageFaqs } from '@/data/homepage-faqs';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Star, ArrowRight, ChevronLeft, ChevronRight, Award, Gem, Paintbrush, Users, Hammer, Armchair, Home as HomeIcon, Phone } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useRef, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import HeroSection from '@/components/home/HeroSection';
import ProductCard from '@/components/ProductCard';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL } from '@/config/business';
import { plainDashes } from '@/lib/plain-punctuation';

const trustItems = [
  { icon: Award, label: '10+ Years Experience', sub: 'Trusted craftsmanship' },
  { icon: Users, label: '5000+ Happy Customers', sub: 'Across Bengaluru' },
  { icon: Paintbrush, label: '100% Customizable', sub: 'Your design, our craft' },
  { icon: Gem, label: 'Free Consultation', sub: 'Expert guidance' },
];

const whyChoose = [
  { icon: Hammer, title: 'Master Craftsmen', desc: '10+ years experience in handcrafting premium furniture' },
  { icon: Gem, title: 'Premium Materials', desc: 'Handpicked leather & fabrics for lasting quality' },
  { icon: Paintbrush, title: 'Custom Designs', desc: 'Built to your exact specifications and style' },
  { icon: Users, title: "Bengaluru's Trusted Name", desc: '5000+ satisfied customers across the city' },
];

const serviceOverview = [
  { title: 'Custom Sofa Manufacturing', desc: 'Get sofas built exactly to your specifications - any size, shape, material, or style.', link: '/services/custom-sofa-manufacturing', icon: Armchair },
  { title: 'Sofa Upholstery Services', desc: 'Breathe new life into your existing furniture with expert re-upholstery and fabric work.', link: '/services/sofa-upholstery', icon: Paintbrush },
  { title: 'Complete Interior Work', desc: 'End-to-end interior design and furniture solutions for homes and offices.', link: '/services/interior-work', icon: HomeIcon },
];

const SectionHeading = ({ eyebrow, title, light = false }: { eyebrow: string; title: string; light?: boolean }) => (
  <div className="text-center mb-10 md:mb-12">
    <p className={`font-semibold tracking-[0.22em] text-[11px] uppercase mb-2.5 ${light ? 'text-[hsl(36_60%_70%)]' : 'text-secondary'}`}>{eyebrow}</p>
    <h2 className={`font-heading text-3xl md:text-[40px] font-semibold leading-tight text-balance ${light ? 'text-primary-foreground' : 'text-foreground'}`}>{title}</h2>
    <span className={`mx-auto mt-4 block h-px w-12 ${light ? 'bg-[hsl(36_60%_70%)]/60' : 'bg-secondary/60'}`} aria-hidden="true" />
  </div>
);

interface IndexProps {
  initialCategories?: any[];
  initialFeaturedProducts?: any[];
}

const Index = ({ initialCategories, initialFeaturedProducts }: IndexProps = {}) => {
  const testimonialRef = useRef<HTMLDivElement>(null);
  const [belowFoldReady, setBelowFoldReady] = useState(false);

  useEffect(() => {
    const w = window as any;
    const idle = w.requestIdleCallback || ((cb: any) => setTimeout(cb, 1500));
    const handle = idle(() => setBelowFoldReady(true));
    return () => {
      if (w.cancelIdleCallback && typeof handle === 'number') w.cancelIdleCallback(handle);
    };
  }, []);

  const { data: categories, isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['home-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order');
      if (error) throw error;
      return data || [];
    },
    initialData: initialCategories,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data: featuredProducts, isError: featuredProductsError } = useQuery({
    queryKey: ['home-featured-products'],
    queryFn: async () => {
      const { data, error } = await supabase.from('products').select('*').eq('is_featured', true).eq('is_active', true).limit(8);
      if (error) throw error;
      return data || [];
    },
    initialData: initialFeaturedProducts,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { data: testimonials } = useQuery({
    queryKey: ['home-testimonials'],
    queryFn: async () => {
      const { data } = await supabase.from('testimonials').select('*').eq('is_featured', true).eq('is_active', true).limit(6);
      return data || [];
    },
    enabled: belowFoldReady,
  });

  const { data: blogPosts } = useQuery({
    queryKey: ['home-blog-posts'],
    queryFn: async () => {
      const { data } = await supabase.from('blog_posts').select('*').eq('is_published', true).order('published_at', { ascending: false }).limit(3);
      return data || [];
    },
    enabled: belowFoldReady,
  });

  const featuredCategories = (categories || []).filter(c => (c.display_order ?? 0) <= 12).slice(0, 8);

  const scrollTestimonials = (dir: 'left' | 'right') => {
    testimonialRef.current?.scrollBy({ left: dir === 'left' ? -350 : 350, behavior: 'smooth' });
  };

  // Real featured products only - never substitute invented ones while
  // loading or if the query comes back empty/fails (see 2026-09-22 audit).
  const displayProducts = featuredProducts || [];

  return (
    <>
      <SEOHead
        title="Sofa Manufacturers in Bangalore | HomSofaDecor HBR Layout"
        description="Custom sofa manufacturers in Bangalore. L-shape, recliner, wooden & sofa-cum-bed sets built to order. Free delivery in HBR Layout. Visit showroom."
        keywords="sofa manufacturers in bangalore, custom sofa bangalore, sofa shop bengaluru, furniture shop hbr layout, sofa nagawara, sofa kalyan nagar, sofa hebbal, sofa indiranagar, l shape sofa bangalore, recliner sofa bangalore, wooden sofa, sofa cum bed"
        canonicalPath="/"
      />
      <FurnitureStoreSchema />
      <WebSiteSchema />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }]} />

      {/* 1. HERO */}
      <HeroSection />

      {/* 1b. KEYWORD INTRO - gives crawlers immediate context */}
      <section className="bg-background border-b border-border/70">
        <div className="container mx-auto px-4 py-7 sm:py-9 text-center max-w-4xl">
          <p className="text-sm text-muted-foreground leading-relaxed sm:hidden">
            <strong className="text-foreground font-semibold">Homsofadecor</strong> is a custom sofa manufacturer and furniture shop in{' '}
            <Link to="/sofa-shop-hbr-layout" className="text-secondary hover:underline font-medium underline-offset-2">HBR Layout, Bengaluru</Link>.
          </p>
          <p className="hidden sm:block text-sm sm:text-[15px] text-muted-foreground leading-relaxed sm:leading-7">
            <strong className="text-foreground font-semibold">Homsofadecor</strong> is a custom sofa manufacturer and furniture shop in <Link to="/sofa-shop-hbr-layout" className="text-secondary hover:underline font-medium underline-offset-2">HBR Layout, Bengaluru</Link>. We craft <Link to="/l-shape-sofa-bengaluru" className="text-secondary hover:underline underline-offset-2">L-shape sofas</Link>, <Link to="/recliner-sofa-bengaluru" className="text-secondary hover:underline underline-offset-2">recliners</Link>, <Link to="/wooden-sofa-bengaluru" className="text-secondary hover:underline underline-offset-2">wooden sofas</Link>, <Link to="/sofa-cum-bed-bengaluru" className="text-secondary hover:underline underline-offset-2">sofa cum beds</Link>, and complete <Link to="/sofa-sets-bengaluru" className="text-secondary hover:underline underline-offset-2">sofa sets</Link> in leather, fabric, and velvet - starting at ₹12,000 with <Link to="/sofa-delivery-bangalore-areas" className="text-secondary hover:underline underline-offset-2">free delivery across Bengaluru</Link> (Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Hebbal, Indiranagar, MG Road, Marathahalli, Jayanagar &amp; more).
          </p>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="py-8 sm:py-10 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 sm:gap-6 rounded-2xl border border-border/70 bg-card px-4 py-6 sm:px-8 sm:py-7 shadow-[0_18px_45px_-34px_rgba(24,46,36,0.45)]">
            {trustItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center shrink-0">
                  <item.icon className="h-5 w-5 text-secondary" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[13px] sm:text-sm font-semibold text-foreground leading-snug">{item.label}</p>
                  <p className="text-[11px] sm:text-xs text-muted-foreground mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED CATEGORIES */}
      <section className="py-12 sm:py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="Browse By Category" title="Our Collections" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {featuredCategories.map((cat, index) => (
              <Link key={cat.id} to={`/category/${cat.slug}`} className="group">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden relative ring-1 ring-black/5">
                  <OptimizedImage
                    src={cat.image || PLACEHOLDER_IMAGES.categoryFallbacks[index % PLACEHOLDER_IMAGES.categoryFallbacks.length]}
                    fallback={PLACEHOLDER_IMAGES.categoryFallbacks[index % PLACEHOLDER_IMAGES.categoryFallbacks.length]}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[hsl(156_38%_8%)]/90 via-[hsl(156_38%_8%)]/25 to-transparent" aria-hidden="true" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-heading font-semibold text-white text-base sm:text-lg leading-snug">{cat.name}</h3>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[hsl(36_60%_72%)] font-semibold">
                      Explore <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
            {categoriesLoading && featuredCategories.length === 0 && Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-2xl bg-muted animate-pulse" />
            ))}
            {categoriesError && (
              <p role="alert" className="col-span-full text-center text-sm text-muted-foreground">
                Collections are temporarily unavailable. Please try again later.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      {displayProducts.length > 0 && (
      <section className="py-12 sm:py-20 bg-muted/40 border-y border-border/60">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="Handpicked For You" title="Our Best Sellers" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {displayProducts.slice(0, 8).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-10 sm:mt-12">
            <Button asChild variant="outline" size="lg" className="rounded-full px-8 bg-card">
              <Link to="/products">View All Products <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
      )}
      {featuredProductsError && (
        <p role="alert" className="container mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          Featured products are temporarily unavailable. Please try again later.
        </p>
      )}

      {/* 5. WHY CHOOSE US */}
      <section className="py-12 sm:py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="Our Promise" title="Why Choose HOMSOFADECOR" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {whyChoose.map((item, i) => (
              <Card key={i} className="text-center rounded-2xl border-border/70 bg-card shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-26px_rgba(24,46,36,0.4)]">
                <CardContent className="p-7">
                  <div className="w-14 h-14 rounded-full bg-secondary/10 border border-secondary/20 text-secondary flex items-center justify-center mx-auto mb-4">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SERVICES OVERVIEW */}
      <section className="py-12 sm:py-20 bg-muted/40 border-y border-border/60">
        <div className="container mx-auto px-4">
          <SectionHeading eyebrow="What We Offer" title="Our Services" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {serviceOverview.map((svc, i) => (
              <Card key={i} className="rounded-2xl border-border/70 bg-card shadow-none hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-26px_rgba(24,46,36,0.4)] transition-all duration-300 group">
                <CardContent className="p-7 sm:p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/10 text-primary flex items-center justify-center mx-auto mb-5 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <svc.icon className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-foreground mb-3">{svc.title}</h3>
                  <p className="text-sm text-muted-foreground mb-6 leading-relaxed">{svc.desc}</p>
                  <Button asChild variant="outline" className="rounded-full bg-transparent border-primary/25 hover:bg-primary hover:text-primary-foreground hover:border-primary">
                    <Link to={svc.link}>View service details</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      {testimonials && testimonials.length > 0 && (
        <section className="py-16 sm:py-24 bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] text-primary-foreground relative overflow-hidden">
          <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-[hsl(36_55%_55%)]/10 -translate-x-1/2 -translate-y-1/2 blur-2xl" aria-hidden="true" />
          <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full bg-[hsl(36_55%_55%)]/10 translate-x-1/3 translate-y-1/3 blur-2xl" aria-hidden="true" />
          <div className="container mx-auto px-4 relative z-10">
            <SectionHeading eyebrow="Testimonials" title="What Our Customers Say" light />
            <div className="relative">
              <div ref={testimonialRef} className="flex gap-5 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 -mx-4 px-4">
                {testimonials.map(t => (
                  <div key={t.id} className="snap-center shrink-0 w-[300px] sm:w-[340px] bg-white/[0.06] backdrop-blur rounded-2xl p-6 sm:p-7 border border-white/10">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-[hsl(36_62%_66%)] text-[hsl(36_62%_66%)]" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed text-primary-foreground/85 mb-6 italic line-clamp-4">"{t.review}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[hsl(36_55%_55%)]/20 border border-[hsl(36_55%_55%)]/30 flex items-center justify-center text-[hsl(36_62%_72%)] font-bold text-sm">
                        {t.customer_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-[hsl(36_62%_72%)]">{t.customer_name}</p>
                        <p className="text-xs text-primary-foreground/55">Bengaluru</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {testimonials.length > 2 && (
                <div className="flex justify-center gap-3 mt-7">
                  <button aria-label="Previous testimonial" onClick={() => scrollTestimonials('left')} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button aria-label="Next testimonial" onClick={() => scrollTestimonials('right')} className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 8. LATEST BLOG */}
      {blogPosts && blogPosts.length > 0 && (
        <section className="py-12 sm:py-20 bg-background">
          <div className="container mx-auto px-4">
            <SectionHeading eyebrow="From Our Blog" title="Latest Articles" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-7">
              {blogPosts.map(post => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group">
                  <Card className="overflow-hidden rounded-2xl h-full border-border/70 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-28px_rgba(24,46,36,0.42)]">
                    <div className="aspect-[16/10] overflow-hidden relative">
                      <OptimizedImage
                        src={post.featured_image || PLACEHOLDER_IMAGES.blogDefault}
                        fallback={PLACEHOLDER_IMAGES.blogDefault}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                      {post.published_at && (
                        <div className="absolute top-3 left-3 bg-background/95 backdrop-blur text-center rounded-xl px-3 py-1.5 shadow-sm border border-border/60">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-secondary leading-none">{format(new Date(post.published_at), 'MMM')}</span>
                          <span className="block text-lg font-bold leading-tight text-foreground mt-0.5">{format(new Date(post.published_at), 'dd')}</span>
                        </div>
                      )}
                    </div>
                    <CardContent className="p-5 sm:p-6">
                      {post.category && (
                        <span className="text-[10px] text-secondary font-semibold uppercase tracking-[0.18em]">{post.category}</span>
                      )}
                      <h3 className="font-heading text-xl font-semibold text-foreground mt-1.5 mb-2 leading-snug line-clamp-2 group-hover:text-primary transition-colors">{post.title}</h3>
                      {post.excerpt && <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">{plainDashes(post.excerpt)}</p>}
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary">
                        Read more <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. CTA SECTION */}
      <section className="py-14 sm:py-20 bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] text-primary-foreground relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[hsl(36_55%_55%)]/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-[hsl(36_55%_55%)]/10 blur-3xl" aria-hidden="true" />
        <div className="container mx-auto px-4 text-center relative">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-[42px] font-semibold mb-4 text-balance">Ready to Transform Your Living Space?</h2>
          <p className="text-primary-foreground/80 max-w-lg mx-auto mb-5 text-sm sm:text-base leading-relaxed">Call us today for a free consultation and personalized quote.</p>
          <a href={`tel:${PHONE_PRIMARY_TEL}`} className="inline-flex items-center gap-2 text-[hsl(36_62%_72%)] font-semibold text-base sm:text-lg mb-8 hover:underline underline-offset-4">
            <Phone className="h-5 w-5" aria-hidden="true" /> {PHONE_PRIMARY}
          </a>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full px-9 h-12 font-semibold shadow-lg shadow-black/20">
              <Link to="/contact">Get Free Quote</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-9 h-12 border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white">
              <Link to="/products">Browse Collection</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 10. FAQ SECTION */}
      <FaqSection
        faqs={homepageFaqs}
        title="Frequently Asked Questions"
        eyebrow="Got Questions?"
        className="bg-background"
      />
    </>
  );
};

export default Index;
