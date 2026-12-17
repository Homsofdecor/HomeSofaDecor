import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, FAQSchema, PersonSchema } from '@/components/SchemaMarkup';
import { Shield, Users, Award, MapPin, Paintbrush, Star, Gem, Heart } from 'lucide-react';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import { Link } from '@/lib/router-compat';
import { useEffect, useRef, useState } from 'react';
import { ADDRESS_FULL, HOURS_SUMMARY } from '@/config/business';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const counters = [
  { label: 'Years of Experience', target: 10, suffix: '+' },
  { label: 'Happy Customers', target: 5000, suffix: '+' },
  { label: 'Sofa Designs', target: 200, suffix: '+' },
  { label: 'Master Craftsmen', target: 15, suffix: '+' },
];

const strengths = [
  { icon: Paintbrush, title: 'Master Craftsmen', desc: 'Our artisans bring decades of woodworking and upholstery expertise to every piece they create.' },
  { icon: Gem, title: 'Premium Materials', desc: 'We source only the finest fabrics, leathers, and hardwoods for lasting durability and elegance.' },
  { icon: Star, title: 'Custom Designs', desc: 'Every sofa and furniture piece is tailored to your space, style, and comfort preferences.' },
  { icon: Heart, title: 'Customer-First Approach', desc: 'From consultation to delivery, we prioritise your satisfaction at every step.' },
];

const faqs = [
  { q: 'How long has HOMSOFADECOR been in business?', a: 'HOMSOFADECOR has been manufacturing premium sofas and furniture in Bengaluru for over 10 years, serving thousands of happy customers across the city.' },
  { q: 'Do you offer custom furniture designs?', a: 'Yes! Custom furniture is our specialty. We design and build sofas, dining sets, beds, and more based on your exact specifications, preferred materials, and room dimensions.' },
  { q: 'Where is your workshop located?', a: `Our workshop and showroom are located at ${ADDRESS_FULL}. You are welcome to visit us ${HOURS_SUMMARY}.` },
  { q: 'What warranty do you provide on your furniture?', a: 'We provide a 5-year structural warranty on all our sofas and furniture, covering the frame and internal mechanism. Fabric and leather warranties vary by material chosen.' },
];

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1500;
          const startTime = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return <div ref={ref} className="font-heading text-4xl md:text-5xl font-bold text-secondary">{count}{suffix}</div>;
}

const About = () => (
  <>
    <SEOHead
      title="About HomSofaDecor - Bangalore's Custom Sofa Makers"
      description="10+ years crafting handmade sofas in HBR Layout, Bangalore. Meet the family workshop behind every HomSofaDecor sectional, recliner & wooden sofa set."
      keywords="sofa manufacturers in bangalore, custom sofa makers bengaluru, hbr layout furniture, homsofadecor about"
      canonicalPath="/about-homsofadecor"
    />
    <FAQSchema faqs={faqs} />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'About Us', url: '/about-homsofadecor' }]} />
    <PersonSchema
      name="Shoaib Khan"
      jobTitle="Founder & CEO"
      knowsAbout={['custom sofa manufacturing', 'upholstery', 'furniture craftsmanship']}
    />

    <section className="py-4">
      <div className="container mx-auto px-4">
        <nav className="text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-secondary">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">About Us</span>
        </nav>

        {/* Hero */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <p className="text-secondary font-medium tracking-widest text-sm mb-3 uppercase">Our Story</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-6">About HOMSOFADECOR - Bengaluru's Trusted Sofa & Furniture Experts</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            HOMSOFADECOR is a premium furniture manufacturing company based in Bengaluru, Karnataka. We specialise in handcrafted sofas, custom furniture, professional upholstery services, and complete interior design solutions. With over a decade of expertise and 5,000+ happy customers, we are one of Bengaluru's most trusted names in home furnishing.
          </p>
        </div>

        {/* Our Story */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 max-w-5xl mx-auto">
          <div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Our Story</h2>
            <p className="text-muted-foreground mb-4">
              HOMSOFADECOR was founded in Bengaluru with a simple yet powerful belief: every home deserves furniture that reflects its owner's taste, comfort, and personality. What started as a small custom sofa manufacturing unit has grown into a complete home furnishing solution trusted by thousands of families.
            </p>
            <p className="text-muted-foreground mb-4">
              Over the past 10+ years, we have evolved from crafting individual sofas to offering end-to-end interior solutions - from living room furniture to bedroom sets, dining tables, office interiors, and professional upholstery services.
            </p>
            <p className="text-muted-foreground">
              Our commitment to quality materials, skilled craftsmanship, and customer satisfaction has made us a household name in Bengaluru's furniture industry.
            </p>
          </div>
          <div>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Our Mission</h2>
            <p className="text-muted-foreground mb-4">
              To deliver premium, handcrafted furniture that transforms living spaces into expressions of elegance and comfort. We combine traditional woodworking artistry with contemporary design sensibilities to create furniture that is both beautiful and built to last.
            </p>
            <p className="text-muted-foreground">
              We believe that luxury furniture doesn't need to come with a luxury price tag. By manufacturing directly and cutting out middlemen, we offer factory-direct pricing without compromising on quality.
            </p>
          </div>
        </div>

        {/* What Sets Us Apart */}
        <div className="mb-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground text-center mb-10">What Sets Us Apart</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {strengths.map(s => (
              <div key={s.title} className="text-center p-6 rounded-lg bg-card border border-border">
                <div className="bg-muted rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-4">
                  <s.icon className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Our Numbers */}
        <div className="bg-primary text-primary-foreground rounded-lg p-10 md:p-16 mb-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-center mb-10">Our Numbers Speak</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {counters.map(c => (
              <div key={c.label}>
                <AnimatedCounter target={c.target} suffix={c.suffix} />
                <p className="text-sm mt-2 opacity-80">{c.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Founder */}
        <div className="max-w-3xl mx-auto mb-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground text-center mb-8">Meet the Founder</h2>
          <div className="bg-card border border-border rounded-lg p-8 md:p-10 text-center">
            <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4">
              <OptimizedImage src={PLACEHOLDER_IMAGES.founder} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Shoaib Khan - Founder" className="w-full h-full object-cover" />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">Shoaib Khan</h3>
            <p className="text-secondary font-medium text-sm mb-4">Founder & Lead Designer</p>
            <p className="text-muted-foreground leading-relaxed">
              With over 10 years of hands-on experience in furniture manufacturing, upholstery, and interior design, Shoaib Khan founded HOMSOFADECOR with a vision to make premium, handcrafted furniture accessible to every home in Bengaluru. His deep understanding of materials, construction techniques, and design aesthetics ensures that every piece of furniture leaving the HOMSOFADECOR workshop meets the highest standards of quality and craftsmanship.
            </p>
          </div>
        </div>

        {/* Our Workshop */}
        <div className="max-w-4xl mx-auto mb-20">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground text-center mb-8">Our Workshop</h2>
          <div className="rounded-lg aspect-video overflow-hidden mb-6">
            <OptimizedImage src={PLACEHOLDER_IMAGES.workshop} fallback={PLACEHOLDER_IMAGES.productDefault} alt="HOMSOFADECOR furniture workshop in Bengaluru" className="w-full h-full object-cover" loading="lazy" />
          </div>
          <p className="text-muted-foreground text-center leading-relaxed">
            Our state-of-the-art workshop in HBR Layout, Bengaluru, is where raw materials are transformed into stunning furniture pieces. Every sofa frame is built with kiln-dried hardwood, joints are reinforced with dowels and corner blocks, and each piece undergoes rigorous quality checks before delivery. From cutting and shaping to upholstery and finishing, every step is handled by skilled artisans who take pride in their craft.
          </p>
        </div>

        {/* FAQ */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  </>
);

export default About;
