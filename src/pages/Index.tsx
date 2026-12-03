import SEOHead from '@/components/SEOHead';
import { FurnitureStoreSchema, WebSiteSchema, BreadcrumbSchema } from '@/components/SchemaMarkup';
import FaqSection from '@/components/FaqSection';
import { homepageFaqs } from '@/data/homepage-faqs';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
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
  { title: 'Custom Sofa Manufacturing', desc: 'Get sofas built exactly to your specifications - any size, shape, material, or style.', link: '/services/custom-sofa-manufacturing', icon: Armchair, bg: 'bg-teal-50', iconBg: 'bg-teal-100', iconText: 'text-teal-600' },
  { title: 'Sofa Upholstery Services', desc: 'Breathe new life into your existing furniture with expert re-upholstery and fabric work.', link: '/services/sofa-upholstery', icon: Paintbrush, bg: 'bg-amber-50', iconBg: 'bg-amber-100', iconText: 'text-amber-600' },
  { title: 'Complete Interior Work', desc: 'End-to-end interior design and furniture solutions for homes and offices.', link: '/services/interior-work', icon: HomeIcon, bg: 'bg-violet-50', iconBg: 'bg-violet-100', iconText: 'text-violet-600' },
];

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

  const { data: categories } = useQuery({
    queryKey: ['home-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order');
      return data || [];
    },
    initialData: initialCategories,
    staleTime: 5 * 60 * 1000,
  });

  const { data: featuredProducts } = useQuery({
    queryKey: ['home-featured-products'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('*').eq('is_featured', true).eq('is_active', true).limit(8);
      return data || [];
    },
    initialData: initialFeaturedProducts,
    staleTime: 5 * 60 * 1000,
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
      <section className="bg-background border-b border-border">
        <div className="container mx-auto px-4 py-6 sm:py-8 text-center max-w-3xl">
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Homsofadecor</strong> is a custom sofa manufacturer and furniture shop in <Link to="/sofa-shop-hbr-layout" className="text-secondary hover:underline font-medium">HBR Layout, Bengaluru</Link>. We craft <Link to="/l-shape-sofa-bengaluru" className="text-secondary hover:underline">L-shape sofas</Link>, <Link to="/recliner-sofa-bengaluru" className="text-secondary hover:underline">recliners</Link>, <Link to="/wooden-sofa-bengaluru" className="text-secondary hover:underline">wooden sofas</Link>, <Link to="/sofa-cum-bed-bengaluru" className="text-secondary hover:underline">sofa cum beds</Link>, and complete <Link to="/sofa-sets-bengaluru" className="text-secondary hover:underline">sofa sets</Link> in leather, fabric, and velvet - starting at ₹12,000 with <Link to="/sofa-delivery-bangalore-areas" className="text-secondary hover:underline">free delivery across Bengaluru</Link> (Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Hebbal, Indiranagar, MG Road, Marathahalli, Jayanagar &amp; more).
          </p>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="py-6 sm:py-10 bg-background border-b border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {trustItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 justify-center">
                <div className="w-11 h-11 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                  <item.icon className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED CATEGORIES */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Browse By Category</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Our Collections</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
            {featuredCategories.map((cat, index) => (
              <Link key={cat.id} to={`/category/${cat.slug}`} className="group">
                <div className="aspect-square rounded-xl overflow-hidden relative">
                  <OptimizedImage
                    src={cat.image || PLACEHOLDER_IMAGES.categoryFallbacks[index % PLACEHOLDER_IMAGES.categoryFallbacks.length]}
                    fallback={PLACEHOLDER_IMAGES.categoryFallbacks[index % PLACEHOLDER_IMAGES.categoryFallbacks.length]}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-heading font-semibold text-white text-sm md:text-base">{cat.name}</h3>
                    <span className="text-xs text-secondary font-medium group-hover:underline">Explore →</span>
                  </div>
                </div>
              </Link>
            ))}
            {featuredCategories.length === 0 && Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS */}
      {displayProducts.length > 0 && (
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Handpicked For You</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Our Best Sellers</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {displayProducts.slice(0, 8).map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-10">
            <Button asChild variant="outline" size="lg" className="rounded-full px-8">
              <Link to="/products">View All Products <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
        </div>
      </section>
      )}

      {/* 5. WHY CHOOSE US */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Our Promise</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Why Choose HOMSOFADECOR</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChoose.map((item, i) => {
              const cardColors = [
                'bg-[hsl(145,40%,92%)]',
                'bg-[hsl(45,80%,90%)]',
                'bg-[hsl(80,50%,90%)]',
                'bg-[hsl(340,50%,93%)]',
              ];
              const iconColors = [
                'bg-[hsl(145,40%,82%)] text-[hsl(145,40%,30%)]',
                'bg-[hsl(45,80%,80%)] text-[hsl(45,60%,30%)]',
                'bg-[hsl(80,50%,80%)] text-[hsl(80,40%,30%)]',
                'bg-[hsl(340,50%,83%)] text-[hsl(340,40%,35%)]',
              ];
              return (
                <Card key={i} className={`text-center border-0 shadow-xs hover:shadow-lg transition-all rounded-xl ${cardColors[i]}`}>
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 ${iconColors[i]}`}>
                      <item.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-heading font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SERVICES OVERVIEW */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">What We Offer</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Our Services</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {serviceOverview.map((svc, i) => (
              <Card key={i} className={`${svc.bg} border-0 hover:shadow-lg transition-all rounded-xl group`}>
                <CardContent className="p-8 text-center">
                  <div className={`w-16 h-16 rounded-full ${svc.iconBg} flex items-center justify-center mx-auto mb-5`}>
                    <svc.icon className={`h-7 w-7 ${svc.iconText}`} />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-3 group-hover:text-secondary transition-colors">{svc.title}</h3>
                  <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{svc.desc}</p>
                  <Button asChild variant="outline" className="rounded-full">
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
        <section className="py-20 bg-primary text-primary-foreground relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-secondary/5 -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-secondary/5 translate-x-1/3 translate-y-1/3" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-12">
              <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Testimonials</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold">What Our Customers Say</h2>
            </div>
            <div className="relative">
              <div ref={testimonialRef} className="flex gap-6 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-4 -mx-4 px-4">
                {testimonials.map(t => (
                  <div key={t.id} className="snap-center shrink-0 w-[320px] bg-primary-foreground/10 backdrop-blur rounded-2xl p-6 border border-primary-foreground/10">
                    <div className="flex gap-0.5 mb-4">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-secondary text-secondary" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed opacity-90 mb-6 italic line-clamp-4">"{t.review}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center text-secondary font-bold text-sm">
                        {t.customer_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-secondary">{t.customer_name}</p>
                        <p className="text-xs opacity-50">Bengaluru</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {testimonials.length > 2 && (
                <div className="flex justify-center gap-3 mt-6">
                  <button aria-label="Previous testimonial" onClick={() => scrollTestimonials('left')} className="w-10 h-10 rounded-full border border-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/10 transition-colors">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button aria-label="Next testimonial" onClick={() => scrollTestimonials('right')} className="w-10 h-10 rounded-full border border-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/10 transition-colors">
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
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">From Our Blog</p>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Latest Articles</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {blogPosts.map(post => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group">
                  <Card className="overflow-hidden hover:shadow-lg transition-all h-full rounded-xl border-border">
                    {post.featured_image ? (
                      <div className="aspect-video overflow-hidden relative">
                        <OptimizedImage src={post.featured_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        {post.published_at && (
                          <div className="absolute top-3 right-3 bg-secondary text-secondary-foreground text-center rounded-lg px-2.5 py-1.5 shadow-md">
                            <span className="block text-xs font-bold uppercase">{format(new Date(post.published_at), 'MMM')}</span>
                            <span className="block text-lg font-bold leading-none">{format(new Date(post.published_at), 'dd')}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="aspect-video overflow-hidden relative">
                        <OptimizedImage src={PLACEHOLDER_IMAGES.blogDefault} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    )}
                    <CardContent className="p-5">
                      {post.category && (
                        <span className="text-[10px] text-secondary font-semibold uppercase tracking-wider">{post.category}</span>
                      )}
                      <h3 className="font-heading text-lg font-semibold text-foreground mt-1 mb-2 line-clamp-2 group-hover:text-secondary transition-colors">{post.title}</h3>
                      {post.excerpt && <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{plainDashes(post.excerpt)}</p>}
                      <span className="text-sm font-medium text-secondary group-hover:underline">Read more →</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. CTA SECTION */}
      <section className="py-12 sm:py-20 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Living Space?</h2>
          <p className="opacity-80 max-w-lg mx-auto mb-4 text-sm sm:text-base">Call us today for a free consultation and personalized quote.</p>
          <a href={`tel:${PHONE_PRIMARY_TEL}`} className="inline-flex items-center gap-2 text-secondary font-semibold text-base sm:text-lg mb-8">
            <Phone className="h-5 w-5" /> {PHONE_PRIMARY}
          </a>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full px-10 shadow-lg">
              <Link to="/contact">Get Free Quote</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-10 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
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
