import SEOHead from '@/components/SEOHead';
import { LocalBusinessSchema, FAQSchema, BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Phone, ChevronRight, MessageCircle } from 'lucide-react';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_PRIMARY_WA } from '@/config/business';

const faqs = [
  { q: 'Where can I buy premium sofas in Bengaluru?', a: 'HOMSOFADECOR in HBR Layout, Bengaluru offers a wide range of premium sofas including L-shape, recliner, leather, and custom-designed sofas. Visit our showroom or browse online.' },
  { q: 'What is the price range for sofas in Bengaluru?', a: 'Our sofas start from ₹15,000 for compact 2-seaters and go up to ₹2,50,000+ for premium custom configurations. We offer factory-direct pricing without middlemen.' },
  { q: 'Do you deliver sofas across Bengaluru?', a: 'Yes, we provide free delivery across all areas of Bengaluru (pincodes starting with 560). For locations outside the city, a nominal shipping charge applies.' },
  { q: 'Can I get a custom sofa made in Bengaluru?', a: 'Absolutely! Custom sofa manufacturing is our specialty. Choose your dimensions, fabric, color, and design. Our craftsmen will build it in our Bengaluru workshop within 2-4 weeks.' },
  { q: 'Do you offer sofa warranties?', a: 'Yes, all HOMSOFADECOR sofas come with a 5-year structural warranty covering the frame and mechanism. Upholstery warranties vary by material.' },
];

const SofasInBengaluru = () => (
  <>
    <SEOHead
      title="Buy Premium Sofas in Bengaluru | HOMSOFADECOR"
      description="Shop premium handcrafted sofas in Bengaluru at HOMSOFADECOR. L-shape sofas, recliners, leather sofas, custom designs. Factory-direct pricing. Free delivery."
      keywords="sofas in Bengaluru, buy sofas Bengaluru, L shape sofa Bengaluru, recliner sofa Bengaluru, custom sofa Bengaluru, sofa shop Bengaluru, HOMSOFADECOR"
      canonicalPath="/sofa-sets-bengaluru"
    />
    <LocalBusinessSchema />
    <FAQSchema faqs={faqs} />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Sofas in Bengaluru', url: '/sofas-in-bengaluru' }]} />

    <section className="py-8">
      <div className="container mx-auto px-4">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Sofas in Bengaluru</span>
        </nav>

        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl overflow-hidden mb-8 aspect-[21/9]">
            <OptimizedImage src={PLACEHOLDER_IMAGES.bengaluruHero} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Premium sofas in Bengaluru" className="w-full h-full object-cover" hero />
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">Buy Premium Sofas in Bengaluru - HOMSOFADECOR</h1>

          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            Looking for the perfect sofa in Bengaluru? HOMSOFADECOR is the city's most trusted sofa manufacturer and retailer, offering an extensive collection of handcrafted sofas designed for Indian homes. Whether you're furnishing a compact apartment in Koramangala or a spacious villa in Whitefield, we have the perfect sofa for your living space.
          </p>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Why Buy Sofas from HOMSOFADECOR Bengaluru?</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            With over 10 years of experience in furniture manufacturing, HOMSOFADECOR has earned the trust of 5,000+ families across Bengaluru. We manufacture every sofa in our own workshop in HBR Layout, ensuring premium quality control and factory-direct pricing. Unlike retail showrooms that mark up prices, we offer direct-from-manufacturer rates, saving you 30-40% on comparable quality.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-6">
            Our collection includes L-shape sofas for spacious living rooms, compact 2-seaters for apartments, luxurious recliner sofas for ultimate relaxation, genuine leather sofas for a premium aesthetic, and fully customisable sofas built to your exact specifications. Every piece is crafted with kiln-dried hardwood frames, high-density foam, and premium upholstery materials.
          </p>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Our Popular Sofa Collections</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { label: 'L-Shape Sofas', href: '/category/l-shape-sofas' },
              { label: 'Recliner Sofas', href: '/category/recliner-sofas' },
              { label: 'Leather Sofas', href: '/category/leather-sofas' },
              { label: 'Fabric Sofas', href: '/products?material=fabric' },
            ].map(c => (
              <Link key={c.href} to={c.href} className="block p-4 bg-muted rounded-lg hover:bg-muted/80 transition-colors">
                <span className="font-heading font-semibold text-foreground">{c.label}</span>
                <span className="text-sm text-secondary ml-2">→ Browse Collection</span>
              </Link>
            ))}
          </div>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full mb-10">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="bg-muted rounded-xl p-8 text-center">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-3">Ready to Find Your Perfect Sofa?</h2>
            <p className="text-muted-foreground mb-6">Visit our showroom in HBR Layout or call us for a free consultation.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <a href={`tel:${PHONE_PRIMARY_TEL}`}><Phone className="mr-2 h-4 w-4" /> Call: {PHONE_PRIMARY}</a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%27m%20looking%20for%20sofas%20in%20Bengaluru.`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" /> Chat on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default SofasInBengaluru;
