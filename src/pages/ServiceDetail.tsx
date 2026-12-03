import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, ServiceSchema, FAQSchema } from '@/components/SchemaMarkup';
import { useParams, Link, Navigate } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ChevronRight, Phone, MessageCircle, ArrowRight, CheckCircle } from 'lucide-react';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_PRIMARY_WA } from '@/config/business';

interface ServiceConfig {
  title: string;
  metaTitle: string;
  metaDescription: string;
  hero: string;
  sections: { heading: string; content: string; bullets?: string[] }[];
  process?: { step: string; desc: string }[];
  faqs: { q: string; a: string }[];
  relatedSlugs: string[];
  // `href` overrides the default `/category/${slug}` target - used when the
  // real destination isn't a category page (e.g. a filtered product listing).
  categoryLinks?: { label: string; slug?: string; href?: string }[];
}

const serviceData: Record<string, ServiceConfig> = {
  'custom-sofa-manufacturing': {
    title: 'Custom Sofa Manufacturing',
    metaTitle: 'Custom Sofa Manufacturing in Bengaluru | HOMSOFADECOR',
    metaDescription: 'Get custom sofas manufactured to your exact design, size and fabric. Premium craftsmanship in Bengaluru with free consultation.',
    hero: 'Custom Sofa Manufacturing in Bengaluru - Built to Your Design',
    sections: [
      { heading: 'What We Offer', content: 'At HOMSOFADECOR, we manufacture sofas from scratch based on your unique requirements. Whether you need a specific size, shape, fabric, or design - we build it for you with premium materials and expert craftsmanship.', bullets: ['Any size and configuration', 'Choice of 200+ fabrics and leathers', 'Solid hardwood frames', 'High-density foam for lasting comfort', 'Custom color matching', 'Delivery and installation included'] },
      { heading: 'Materials We Use', content: 'We source only the finest materials for our custom sofas. Our frames are built with kiln-dried hardwood for maximum durability. We offer premium upholstery options including Italian leather, imported fabrics, velvet, chenille, and high-grade leatherette.' },
      { heading: 'Why Choose Custom Over Ready-Made?', content: 'A custom sofa fits your space perfectly, matches your interior design, and lasts significantly longer than mass-produced furniture. You get to choose every detail - from the arm style to the leg finish.', bullets: ['Perfect fit for your room dimensions', 'Unique design that reflects your taste', 'Higher quality materials and construction', 'Better value for money in the long run'] },
      { heading: 'Pricing', content: 'Custom sofa pricing starts from ₹15,000 for a 2-seater and varies based on size, fabric choice, and design complexity. We provide detailed quotes after understanding your requirements - no hidden charges.' },
    ],
    process: [
      { step: 'Consultation', desc: 'We visit your home or you visit our showroom. We discuss your needs, take measurements, and understand your style.' },
      { step: 'Design', desc: 'Our team creates a design proposal with fabric samples. You approve the design before we start manufacturing.' },
      { step: 'Manufacturing', desc: 'Your sofa is built by skilled craftsmen in our Bengaluru workshop. Quality checks at every stage.' },
      { step: 'Delivery', desc: 'We deliver and install your sofa at your home. Final adjustments made on-site to ensure perfection.' },
    ],
    faqs: [
      { q: 'How long does custom sofa manufacturing take?', a: 'Typically 2-4 weeks depending on the design complexity and fabric availability.' },
      { q: 'Can I see fabric samples before ordering?', a: 'Yes! We have 200+ fabric and leather samples available at our showroom. We can also bring samples to your home.' },
      { q: 'Do you offer a warranty on custom sofas?', a: 'Yes, all our custom sofas come with a 5-year warranty on frame and 2-year warranty on upholstery.' },
      { q: 'What is the minimum order for custom sofas?', a: 'There is no minimum order. We manufacture single pieces as well as bulk orders.' },
      { q: 'Do you deliver outside Bengaluru?', a: 'Yes, we deliver across Karnataka and can arrange shipping to other states. Delivery within Bengaluru is free.' },
    ],
    relatedSlugs: ['sofa-upholstery', 'interior-work', 'commercial-upholstery'],
    categoryLinks: [{ label: 'L-Shape Sofas', slug: 'l-shape-sofas' }, { label: 'Fabric Sofas', href: '/products?material=fabric' }],
  },
  'sofa-upholstery': {
    title: 'Sofa Upholstery Services',
    metaTitle: 'Sofa Upholstery Services in Bengaluru | HOMSOFADECOR',
    metaDescription: 'Expert sofa re-upholstery and restoration in Bengaluru. Fabric, leather, velvet, and leatherette options. Free pickup and delivery.',
    hero: 'Professional Sofa Upholstery Services in Bengaluru',
    sections: [
      { heading: 'What is Sofa Upholstery?', content: 'Upholstery is the process of re-covering your existing sofa with new fabric or leather. It\'s a cost-effective way to transform worn-out furniture into something that looks and feels brand new - while keeping the frame you love.' },
      { heading: 'Upholstery Types We Offer', content: 'We work with a wide range of materials to match your style and budget:', bullets: ['Fabric Upholstery - Breathable, wide variety of patterns and colors', 'Leather Upholstery - Premium, durable, and elegant', 'Velvet Upholstery - Luxurious feel with rich colors', 'Leatherette Upholstery - Affordable leather-look alternative, easy to maintain'] },
      { heading: 'Our Upholstery Process', content: 'Our process is designed for your convenience. We pick up your sofa, re-upholster it at our workshop, and deliver it back - typically within 3-5 working days.' },
      { heading: 'Pricing', content: 'Upholstery pricing depends on sofa size, fabric type, and condition. Starting prices: 2-Seater from ₹4,000, 3-Seater from ₹6,000, L-Shape from ₹10,000. Contact us for an exact quote.' },
    ],
    process: [
      { step: 'Inspection', desc: 'We inspect your sofa condition and discuss fabric options with you.' },
      { step: 'Fabric Selection', desc: 'Choose from our wide range of fabrics and leathers. We bring samples to your home.' },
      { step: 'Re-upholstery', desc: 'Your sofa is carefully re-upholstered at our workshop by experienced craftsmen.' },
      { step: 'Delivery', desc: 'We deliver the restored sofa back to your home, looking and feeling brand new.' },
    ],
    faqs: [
      { q: 'How long does sofa upholstery take?', a: 'Most upholstery work is completed within 3-5 working days after pickup.' },
      { q: 'Do you offer free pickup and delivery?', a: 'Yes, we offer free pickup and delivery within Bengaluru city limits.' },
      { q: 'Can you repair the sofa frame during upholstery?', a: 'Yes, we can repair or reinforce the frame if needed. Frame repair costs are quoted separately.' },
      { q: 'Is it worth re-upholstering an old sofa?', a: 'Absolutely! If the frame is in good condition, re-upholstery costs much less than buying new and gives you a like-new sofa.' },
      { q: 'What fabrics are best for homes with pets?', a: 'We recommend microfiber, crypton, or tightly-woven fabrics that resist pet hair and scratches.' },
    ],
    relatedSlugs: ['custom-sofa-manufacturing', 'commercial-upholstery', 'car-seat-upholstery'],
    categoryLinks: [{ label: 'Leather Sofas', slug: 'leather-sofas' }, { label: 'Fabric Sofas', href: '/products?material=fabric' }],
  },
  'commercial-upholstery': {
    title: 'Commercial Upholstery',
    metaTitle: 'Commercial Upholstery in Bengaluru | HOMSOFADECOR',
    metaDescription: 'Professional commercial upholstery for offices, hotels, restaurants, and hospitals in Bengaluru. Bulk orders welcome.',
    hero: 'Commercial Upholstery Services for Offices & Hotels in Bengaluru',
    sections: [
      { heading: 'Industries We Serve', content: 'We provide commercial upholstery services to businesses across Bengaluru:', bullets: ['Corporate Offices - Ergonomic chairs, reception sofas, conference seating', 'Hotels & Resorts - Lobby furniture, room sofas, restaurant booths', 'Restaurants & Cafes - Booth seating, bar stools, outdoor furniture', 'Hospitals & Clinics - Waiting area seating, medical-grade upholstery'] },
      { heading: 'What We Do', content: 'From re-upholstering existing office chairs to manufacturing custom booth seating for restaurants, we handle projects of all sizes. Our commercial-grade materials are designed for high traffic and easy maintenance.' },
      { heading: 'Our Process', content: 'We start with a site visit to assess your needs, provide a detailed quote, and complete the work with minimal disruption to your business. We can work on weekends or after hours for your convenience.' },
    ],
    faqs: [
      { q: 'Do you handle bulk commercial orders?', a: 'Yes, we regularly handle orders of 50-500+ pieces for offices and hotels.' },
      { q: 'Can you work outside business hours?', a: 'Yes, we can schedule work during weekends or after business hours to avoid disruption.' },
      { q: 'Do you offer AMC (Annual Maintenance Contracts)?', a: 'Yes, we offer AMC packages for ongoing furniture maintenance for commercial clients.' },
      { q: 'What is the turnaround time for commercial projects?', a: 'Depends on project size. Small offices: 1 week. Large hotels: 4-8 weeks. We always provide a timeline upfront.' },
    ],
    relatedSlugs: ['sofa-upholstery', 'interior-work', 'custom-sofa-manufacturing'],
  },
  'interior-work': {
    title: 'Interior Design & Furniture',
    metaTitle: 'Interior Design & Furniture Bengaluru | HOMSOFADECOR',
    metaDescription: 'Full-service interior design and custom furniture for living rooms, bedrooms, dining areas, and offices in Bengaluru.',
    hero: 'Complete Interior Design & Furniture Solutions in Bengaluru',
    sections: [
      { heading: 'Our Interior Services', content: 'We offer end-to-end interior design and custom furniture solutions:', bullets: ['Living Room - Sofas, TV units, coffee tables, display cabinets', 'Bedroom - Beds, wardrobes, dressing tables, nightstands', 'Dining Room - Dining tables, chairs, buffets, bar units', 'Home Office - Desks, bookshelves, ergonomic seating'] },
      { heading: 'Why HOMSOFADECOR for Interiors?', content: 'Unlike typical interior designers, we manufacture furniture in-house. This means better quality control, faster delivery, and more competitive pricing. You deal with one team from concept to completion.' },
      { heading: 'Our Process', content: 'We begin with a free consultation to understand your vision and budget. Our designers create 3D renders for your approval. Once approved, our workshop builds everything and we handle installation.' },
    ],
    process: [
      { step: 'Free Consultation', desc: 'We visit your space, understand your style, and discuss budget and timeline.' },
      { step: '3D Design', desc: 'Our designers create detailed 3D renders so you can see exactly how your space will look.' },
      { step: 'Manufacturing', desc: 'Custom furniture is manufactured in our workshop with premium materials.' },
      { step: 'Installation', desc: 'Our team handles complete installation and final styling of your space.' },
    ],
    faqs: [
      { q: 'Do you offer free consultations?', a: 'Yes, we offer a free initial consultation and site visit within Bengaluru.' },
      { q: 'What is the typical project timeline?', a: 'A complete room renovation typically takes 4-6 weeks. Full home interiors: 8-12 weeks.' },
      { q: 'Do you handle civil and electrical work?', a: 'We can coordinate civil and electrical work through our trusted partners if needed.' },
      { q: 'Can I see previous projects?', a: 'Yes, we have a portfolio of completed projects. Visit our gallery page or showroom to see our work.' },
      { q: 'What is the starting budget for interior work?', a: 'Interior projects start from ₹2 lakhs for a single room. Full home interiors from ₹5 lakhs depending on scope.' },
    ],
    relatedSlugs: ['custom-sofa-manufacturing', 'commercial-upholstery', 'sofa-upholstery'],
    categoryLinks: [{ label: 'Recliner Sofas', slug: 'recliner-sofas' }, { label: 'Dining Tables', slug: 'dining-tables' }],
  },
  'car-seat-upholstery': {
    title: 'Car Seat Upholstery',
    metaTitle: 'Car Seat Upholstery in Bengaluru | HOMSOFADECOR',
    metaDescription: 'Premium car seat upholstery and restoration in Bengaluru. Leather, fabric, and custom designs for all car brands.',
    hero: 'Car Seat Upholstery & Restoration in Bengaluru',
    sections: [
      { heading: 'What We Do', content: 'We restore and upgrade car interiors with premium upholstery. Whether your seats are worn out or you want a complete interior makeover, our skilled craftsmen deliver showroom-quality results.', bullets: ['Complete seat re-upholstery', 'Dashboard and door panel restoration', 'Steering wheel and gear knob wrapping', 'Custom seat covers and designs', 'Headliner replacement'] },
      { heading: 'Materials', content: 'We offer a range of automotive-grade materials:', bullets: ['Genuine Leather - Premium feel, durable, and easy to clean', 'Leatherette / PU Leather - Budget-friendly, looks and feels like leather', 'Nappa Leather - Ultra-soft, premium luxury option', 'Fabric - Breathable and comfortable, wide color range'] },
      { heading: 'Car Brands We Service', content: 'We work with all major car brands including Maruti Suzuki, Hyundai, Tata, Mahindra, Toyota, Honda, Kia, MG, BMW, Mercedes-Benz, Audi, and more. No car is too small or too premium for our team.' },
      { heading: 'Pricing', content: 'Car seat upholstery starts from ₹8,000 for basic fabric. Leatherette from ₹12,000. Genuine leather from ₹25,000. Pricing varies by car model and material choice. Contact us for a free quote.' },
    ],
    faqs: [
      { q: 'How long does car seat upholstery take?', a: 'Most cars are completed within 2-3 working days.' },
      { q: 'Do you offer pickup and drop?', a: 'Yes, we offer free pickup and drop within Bengaluru for car upholstery work.' },
      { q: 'Will upholstery affect my car warranty?', a: 'No, seat upholstery does not affect your car\'s manufacturer warranty.' },
      { q: 'Can you match my car\'s original interior color?', a: 'Yes, we can match the original color or customize it to your preference.' },
    ],
    relatedSlugs: ['sofa-upholstery', 'commercial-upholstery', 'custom-sofa-manufacturing'],
  },
};

const allServices = Object.entries(serviceData).map(([slug, cfg]) => ({ slug, title: cfg.title }));

const ServiceDetail = () => {
  const { slug } = useParams();
  const config = slug ? serviceData[slug] : null;

  if (!config) return <Navigate to="/services" replace />;

  const relatedServices = config.relatedSlugs.map(s => ({ slug: s, title: serviceData[s]?.title })).filter(s => s.title);

  return (
    <>
      <SEOHead
        title={config.metaTitle}
        description={config.metaDescription}
        keywords={`${config.title}, ${config.title} Bengaluru, HOMSOFADECOR`}
        canonicalPath={`/services/${slug}`}
      />
      <ServiceSchema name={config.title} description={config.metaDescription} />
      <FAQSchema faqs={config.faqs} />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Services', url: '/services' }, { name: config.title, url: `/services/${slug}` }]} />

      <section className="py-8">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6 flex-wrap">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/services" className="hover:text-foreground">Services</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">{config.title}</span>
          </nav>

          <div className="max-w-4xl mx-auto">
            {/* Hero */}
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-6">{config.hero}</h1>

            {/* Content Sections */}
            {config.sections.map((section, i) => (
              <div key={i} className="mb-10">
                <h2 className="font-heading text-2xl font-semibold text-foreground mb-4">{section.heading}</h2>
                <p className="text-muted-foreground leading-relaxed mb-4">{section.content}</p>
                {section.bullets && (
                  <ul className="space-y-2 mb-4">
                    {section.bullets.map((b, j) => (
                      <li key={j} className="flex items-start gap-2 text-muted-foreground">
                        <CheckCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {/* Process */}
            {config.process && (
              <div className="mb-10">
                <h2 className="font-heading text-2xl font-semibold text-foreground mb-6">Our Process</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {config.process.map((p, i) => (
                    <div key={i} className="bg-muted rounded-lg p-5 text-center">
                      <div className="w-10 h-10 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center mx-auto mb-3 font-bold">{i + 1}</div>
                      <h3 className="font-heading font-semibold text-foreground mb-2">{p.step}</h3>
                      <p className="text-sm text-muted-foreground">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category Links */}
            {config.categoryLinks && config.categoryLinks.length > 0 && (
              <div className="mb-10">
                <h2 className="font-heading text-xl font-semibold text-foreground mb-3">Browse Related Products</h2>
                <div className="flex flex-wrap gap-3">
                  {config.categoryLinks.map(cl => (
                    <Button key={cl.href ?? cl.slug} asChild variant="outline" size="sm">
                      <Link to={cl.href ?? `/category/${cl.slug}`}>{cl.label} <ArrowRight className="ml-1 h-3 w-3" /></Link>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* FAQ */}
            <div className="mb-10">
              <h2 className="font-heading text-2xl font-semibold text-foreground mb-4">Frequently Asked Questions</h2>
              <Accordion type="single" collapsible className="border border-border rounded-lg">
                {config.faqs.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger className="px-4 text-left text-foreground">{faq.q}</AccordionTrigger>
                    <AccordionContent className="px-4 text-muted-foreground">{faq.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>

            {/* Related Services */}
            <div className="mb-10">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-4">Related Services</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedServices.map(rs => (
                  <Card key={rs.slug} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <h3 className="font-heading font-semibold text-foreground mb-2">{rs.title}</h3>
                      <Link to={`/services/${rs.slug}`} className="text-secondary text-sm font-medium hover:underline inline-flex items-center gap-1">
                        Learn More <ArrowRight className="h-3 w-3" />
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="bg-primary text-primary-foreground rounded-xl p-8 md:p-12 text-center">
              <h2 className="font-heading text-2xl font-bold mb-3">Ready to Get Started?</h2>
              <p className="mb-6 opacity-90">Contact us today for a free consultation and quote.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                  <a href={`tel:${PHONE_PRIMARY_TEL}`}><Phone className="mr-2 h-4 w-4" /> Call: {PHONE_PRIMARY}</a>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10">
                  <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent(`Hi, I'm interested in your ${config.title} services.`)}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp Us
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default ServiceDetail;
