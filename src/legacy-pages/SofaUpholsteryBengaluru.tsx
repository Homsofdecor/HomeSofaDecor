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
  { q: 'How much does sofa upholstery cost in Bengaluru?', a: 'Sofa upholstery starts from ₹4,000 for a 2-seater with fabric. Leather upholstery starts from ₹8,000. L-shape sofas from ₹10,000. Exact pricing depends on size, material, and condition.' },
  { q: 'How long does sofa re-upholstery take?', a: 'Most upholstery work is completed within 3-5 working days. We offer free pickup and delivery within Bengaluru.' },
  { q: 'Can you repair a broken sofa frame during upholstery?', a: 'Yes, we can repair or reinforce the frame during re-upholstery. Frame repair costs are quoted separately after inspection.' },
  { q: 'Which fabric is best for sofa upholstery in Bengaluru\'s climate?', a: 'For Bengaluru\'s moderate climate, we recommend breathable cotton or linen blends. For durability, microfiber or chenille are excellent choices. For luxury, velvet works beautifully.' },
  { q: 'Do you offer free pickup and delivery?', a: 'Yes, we provide free pickup and delivery for all upholstery work within Bengaluru city limits.' },
];

const SofaUpholsteryBengaluru = () => (
  <>
    <SEOHead
      title="Best Sofa Upholstery Services in Bengaluru - HOMSOFADECOR"
      description="Professional sofa re-upholstery in Bengaluru by HOMSOFADECOR. Fabric, leather & velvet options with free pickup and delivery from ₹4,000."
      keywords="sofa upholstery Bengaluru, sofa re-upholstery Bengaluru, sofa repair Bengaluru, furniture upholstery Bengaluru, sofa fabric change Bengaluru"
      canonicalPath="/sofa-upholstery-bengaluru"
    />
    <LocalBusinessSchema />
    <ServiceSchema name="Sofa Upholstery Services" description="Professional sofa re-upholstery and restoration services in Bengaluru." />
    <FAQSchema faqs={faqs} />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Sofa Upholstery Bengaluru', url: '/sofa-upholstery-bengaluru' }]} />

    <section className="py-8">
      <div className="container mx-auto px-4">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">Sofa Upholstery Bengaluru</span>
        </nav>

        <div className="max-w-4xl mx-auto">
          <div className="rounded-xl overflow-hidden mb-8 aspect-[21/9]">
            <OptimizedImage src={PLACEHOLDER_IMAGES.serviceUpholstery} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Sofa upholstery services in Bengaluru" className="w-full h-full object-cover" hero />
          </div>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">Best Sofa Upholstery Services in Bengaluru</h1>

          <p className="text-muted-foreground text-lg leading-relaxed mb-6">
            Is your beloved sofa looking tired, worn, or outdated? Don't replace it - transform it with professional upholstery services from HOMSOFADECOR. Our expert craftsmen breathe new life into your existing furniture, giving it a fresh look and feel at a fraction of the cost of buying new.
          </p>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Our Upholstery Services Include</h2>
          <ul className="space-y-2 mb-8">
            {[
              'Complete sofa re-upholstery with fabric or leather',
              'Foam replacement for restored comfort',
              'Frame repair and reinforcement',
              'Spring and webbing restoration',
              'Cushion re-stuffing and reshaping',
              'Recliner mechanism repair',
              'Colour and material upgrade',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-muted-foreground">
                <CheckCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Upholstery Materials We Offer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            {[
              { type: 'Fabric', desc: 'Cotton, linen, chenille - breathable & versatile' },
              { type: 'Leather', desc: 'Genuine leather - premium, durable, timeless' },
              { type: 'Velvet', desc: 'Luxurious texture with rich colours' },
              { type: 'Leatherette', desc: 'Affordable leather-look, easy to maintain' },
            ].map(m => (
              <div key={m.type} className="p-4 bg-muted rounded-lg">
                <span className="font-heading font-semibold text-foreground">{m.type}</span>
                <p className="text-sm text-muted-foreground mt-1">{m.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="font-heading text-2xl font-bold text-foreground mb-4">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
            {[
              { step: 'Inspection', desc: 'We inspect your sofa and discuss options.' },
              { step: 'Fabric Selection', desc: 'Choose from our wide range of materials.' },
              { step: 'Re-upholstery', desc: 'Expert craftsmen restore your sofa (3-5 days).' },
              { step: 'Delivery', desc: 'Free delivery back to your home in Bengaluru.' },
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
            <h2 className="font-heading text-2xl font-bold text-foreground mb-3">Get a Free Upholstery Quote</h2>
            <p className="text-muted-foreground mb-6">Send us photos of your sofa and we'll provide an instant estimate.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <a href={`tel:${PHONE_PRIMARY_TEL}`}><Phone className="mr-2 h-4 w-4" /> Call: {PHONE_PRIMARY}</a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%20need%20sofa%20upholstery%20service%20in%20Bengaluru.`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="mr-2 h-4 w-4" /> Send Photos on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default SofaUpholsteryBengaluru;
