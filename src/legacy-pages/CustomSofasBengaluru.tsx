import SEOHead from '@/components/SEOHead';
import { LocalBusinessSchema, FAQSchema, BreadcrumbSchema, ServiceSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Phone, ChevronRight, MessageCircle, CheckCircle } from 'lucide-react';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_PRIMARY_WA } from '@/config/business';

const faqs = [
  { q: 'How does the custom sofa manufacturing process work?', a: 'We start with a consultation (home visit or showroom), create a design with your preferred dimensions, fabric, and style. After your approval, manufacturing takes 2-4 weeks in our Bengaluru workshop.' },
  { q: 'What materials can I choose for my custom sofa?', a: 'We offer 200+ fabric options including cotton, linen, velvet, chenille, imported fabrics, genuine leather, and leatherette. Frames are built with kiln-dried hardwood.' },
  { q: 'What is the starting price for a custom sofa in Bengaluru?', a: 'Custom sofas start from ₹15,000 for a 2-seater. Pricing varies based on size, material, and design complexity. We provide detailed quotes with no hidden charges.' },
  { q: 'Do you provide a warranty on custom-made sofas?', a: 'Yes - 5-year structural warranty on the frame and mechanism. Fabric and leather warranties vary by material type.' },
  { q: 'Can I see samples before placing my order?', a: 'Yes! We have 200+ fabric and leather samples at our HBR Layout showroom. We can also bring samples to your home for convenience.' },
];

const CustomSofasBengaluru = () => (
  <>
    <SEOHead
      title="Custom Sofa Manufacturing in Bengaluru | HOMSOFADECOR"
      description="Custom sofas manufactured in Bengaluru by HOMSOFADECOR. Choose your design, size & fabric from 200+ materials. 5-year warranty, factory pricing."
      keywords="custom sofa Bengaluru, custom sofa manufacturer Bengaluru, bespoke sofa Bengaluru, made to order sofa Bengaluru, sofa manufacturer Karnataka"
      canonicalPath="/custom-sofa-manufacturers-bengaluru"
    />
    <LocalBusinessSchema />
    <ServiceSchema name="Custom Sofa Manufacturing" description="Bespoke sofa manufacturing in Bengaluru. Choose your dimensions, fabric, and design." />
    <FAQSchema faqs={faqs} />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Custom Sofas Bengaluru', url: '/custom-sofas-bengaluru' }]} />

    <section className="py-8">
      <div className="container mx-auto px-4">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Custom Sofas Bengaluru</span>
        </nav>

        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl overflow-hidden mb-8 aspect-[21/9]">
            <OptimizedImage src={PLACEHOLDER_IMAGES.serviceCustom} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Custom sofa manufacturing in Bengaluru" className="w-full h-full object-cover" hero />
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">Custom Sofa Manufacturing in Bengaluru</h1>

          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            Can't find a sofa that fits your space perfectly? At HOMSOFADECOR, we manufacture custom sofas from scratch - designed to your exact specifications. Whether you need a specific size for an unusual room layout, a particular fabric to match your interior design, or a unique style that isn't available off-the-shelf, our master craftsmen will build it for you.
          </p>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">What You Can Customise</h2>
          <ul className="space-y-2 mb-8">
            {[
              'Exact dimensions to fit your space',
              'Choice of 200+ premium fabrics and leathers',
              'Arm style, back height, and seat depth',
              'Leg material and finish (wood, metal, chrome)',
              'Foam density for your comfort preference',
              'Custom color matching to your interior',
              'Configuration: L-shape, U-shape, sectional, modular',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-muted-foreground">
                <CheckCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Our Manufacturing Process</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { step: 'Consultation', desc: 'Free home visit or showroom meeting to discuss your needs.' },
              { step: 'Design', desc: 'We create a design proposal with fabric samples for approval.' },
              { step: 'Manufacturing', desc: 'Built by skilled craftsmen in our Bengaluru workshop (2-4 weeks).' },
              { step: 'Delivery', desc: 'Free delivery and installation at your home in Bengaluru.' },
            ].map((p, i) => (
              <div key={i} className="bg-muted rounded-lg p-5 text-center">
                <div className="w-10 h-10 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center mx-auto mb-3 font-bold">{i + 1}</div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{p.step}</h3>
                <p className="text-sm text-muted-foreground">{p.desc}</p>
              </div>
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
            <h2 className="font-heading text-2xl font-bold text-foreground mb-3">Get a Free Custom Sofa Quote</h2>
            <p className="text-muted-foreground mb-6">Share your requirements and we'll provide a detailed quote within 24 hours.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <a href={`tel:${PHONE_PRIMARY_TEL}`}><Phone className="mr-2 h-4 w-4" /> Call: {PHONE_PRIMARY}</a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%20need%20a%20custom%20sofa%20quote.`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp Quote
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default CustomSofasBengaluru;
