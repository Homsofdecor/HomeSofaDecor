import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Phone, ChevronRight } from 'lucide-react';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_PRIMARY_WA } from '@/config/business';

const services = [
  { slug: 'custom-sofa-manufacturing', title: 'Custom Sofa Manufacturing', description: 'Get sofas built to your exact design, size, and fabric preferences. Premium craftsmanship delivered to your doorstep in Bengaluru.', image: PLACEHOLDER_IMAGES.serviceCustom },
  { slug: 'sofa-upholstery', title: 'Sofa Upholstery Services', description: 'Restore and transform your old sofas with professional re-upholstery. Choose from fabric, leather, velvet, and leatherette options.', image: PLACEHOLDER_IMAGES.serviceUpholstery },
  { slug: 'commercial-upholstery', title: 'Commercial Upholstery', description: 'Professional upholstery solutions for offices, hotels, restaurants, and commercial spaces across Bengaluru.', image: PLACEHOLDER_IMAGES.serviceCommercial },
  { slug: 'interior-work', title: 'Interior Design & Furniture', description: 'Complete interior design and custom furniture solutions for living rooms, bedrooms, dining areas, and offices.', image: PLACEHOLDER_IMAGES.serviceInterior },
  { slug: 'car-seat-upholstery', title: 'Car Seat Upholstery', description: 'Premium car seat upholstery and restoration services. We work with all major car brands and offer a variety of materials.', image: PLACEHOLDER_IMAGES.serviceCarSeat },
];

const Services = () => (
  <>
      <SEOHead
        title="Custom Sofa & Upholstery Services in Bangalore"
        description="Custom sofa manufacturing and upholstery services in Bangalore. Made in our HBR Layout workshop with 5-year frame warranty."
        keywords="custom sofa services bangalore, sofa upholstery bengaluru, sofa manufacturing hbr layout, wood polishing bangalore"
        canonicalPath="/services"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Services', url: '/services' }]} />

    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Services</span>
        </nav>

        <div className="text-center mb-12">
          <p className="text-secondary font-semibold tracking-[0.22em] text-[11px] mb-2.5 uppercase">What We Offer</p>
          <h1 className="font-heading text-3xl md:text-[42px] font-semibold leading-tight text-foreground mb-4 text-balance">Our Services</h1>
          <span className="mx-auto mb-5 block h-px w-12 bg-secondary/60" aria-hidden="true" />
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">From custom sofa manufacturing to complete interior solutions, we bring craftsmanship and quality to every project.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {services.map(svc => (
            <Card key={svc.slug} className="overflow-hidden rounded-2xl border-border/70 shadow-none transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-26px_rgba(24,46,36,0.4)] group">
              <div className="h-44 overflow-hidden">
                <OptimizedImage src={svc.image} fallback={PLACEHOLDER_IMAGES.serviceCustom} alt={svc.title} className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-700 ease-out" loading="lazy" />
              </div>
              <CardContent className="p-6">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-3">{svc.title}</h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-5 line-clamp-3">{svc.description}</p>
                <Button asChild variant="outline" className="rounded-full border-primary/25 hover:bg-primary hover:text-primary-foreground hover:border-primary">
                  <Link to={`/services/${svc.slug}`}>View service details <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-14 sm:mt-16 text-center rounded-2xl bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] text-primary-foreground p-8 md:p-12 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-20 right-0 h-56 w-56 rounded-full bg-[hsl(36_55%_55%)]/10 blur-3xl" aria-hidden="true" />
          <h2 className="font-heading text-2xl md:text-3xl font-semibold mb-3 relative">Not sure what you need?</h2>
          <p className="text-primary-foreground/80 mb-7 relative">Call us for a free consultation and we'll help you find the right solution.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center relative">
            <Button asChild size="lg" className="rounded-full h-12 bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold">
              <a href={`tel:${PHONE_PRIMARY_TEL}`}><Phone className="mr-2 h-4 w-4" /> Call: {PHONE_PRIMARY}</a>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full h-12 border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white">
              <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent('Hi, I need help choosing the right service.')}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default Services;
