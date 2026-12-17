import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import LeadForm from '@/components/forms/LeadForm';
import FaqSection from '@/components/FaqSection';
import CTAStrip from '@/components/seo/CTAStrip';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { BreadcrumbSchema, ServiceSchema } from '@/components/SchemaMarkup';
import { Button } from '@/components/ui/button';
import {
  Ruler,
  SwatchBook,
  Sofa,
  CheckCircle2,
  Star,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

const FAQS = [
  {
    q: 'How does the custom sofa manufacturing process work?',
    a: 'We start with a consultation (home visit or showroom), create a design with your preferred dimensions, fabric, and style. After your approval, manufacturing takes 2-4 weeks in our Bengaluru workshop.',
  },
  {
    q: 'What materials can I choose for my custom sofa?',
    a: 'We offer 200+ fabric options including cotton, linen, velvet, chenille, imported fabrics, genuine leather, and leatherette. Frames are built with kiln-dried hardwood.',
  },
  {
    q: 'What is the starting price for a custom sofa in Bengaluru?',
    a: 'Custom sofas start from ₹15,000 for a 2-seater. Pricing varies based on size, material, and design complexity. We provide detailed quotes with no hidden charges.',
  },
  {
    q: 'Do you provide a warranty on custom-made sofas?',
    a: 'Yes - 5-year structural warranty on the frame and mechanism. Fabric and leather warranties vary by material type.',
  },
  {
    q: 'Can I see samples before placing my order?',
    a: 'Yes! We have 200+ fabric and leather samples at our HBR Layout showroom. We can also bring samples to your home for convenience.',
  },
];

const GALLERY = [
  {
    image: PLACEHOLDER_IMAGES.categoryFallbacks[0],
    name: 'L-Shaped Sectional',
    desc: 'Tailored chaise lounge crafted for your room dimensions.',
    category: 'L-Shaped Sectional',
  },
  {
    image: PLACEHOLDER_IMAGES.categoryFallbacks[1],
    name: '3-Seater Classic',
    desc: 'Refined proportional linear seating for elegant formal halls.',
    category: '3-Seater',
  },
  {
    image: PLACEHOLDER_IMAGES.categoryFallbacks[2],
    name: 'Luxury Designer Sofa',
    desc: 'Statement corner design in premium leatherette or your chosen fabric.',
    category: 'Custom / Other',
  },
  {
    image: PLACEHOLDER_IMAGES.categoryFallbacks[0],
    name: 'Sofa Cum Bed',
    desc: 'Multi-functional space-saving pullout convertible seating.',
    category: 'Sofa Cum Bed',
  },
];

const WHY_US = [
  { icon: Ruler, title: 'Custom Dimensions', desc: 'Made to precise inch requirements to suit small apartments, large villas, or complex floor plans.' },
  { icon: SwatchBook, title: 'Premium Upholstery', desc: 'Handpicked fabrics and leathers sourced for superior durability, stain resistance, and tactile warmth.' },
  { icon: Sofa, title: 'Made-to-Order', desc: 'Zero mass-production stock. Each sofa is crafted individually upon order specification.' },
];

const PROCESS = [
  { step: 'Consultation', desc: 'Free home visit or showroom meeting to discuss your needs.' },
  { step: 'Design', desc: 'We create a design proposal with fabric samples for approval.' },
  { step: 'Manufacturing', desc: 'Built by skilled craftsmen in our Bengaluru workshop (2-4 weeks).' },
  { step: 'Delivery', desc: 'Free delivery and installation at your home in Bengaluru.' },
];

const CustomSofaQuoteLanding = () => (
  <>
    <SEOHead
      title="Design a Custom Sofa in Bengaluru | Get a Free Quote - Homsofadecor"
      description="Design a premium custom sofa made around your space, style and comfort. 200+ fabrics, 5-year warranty, free consultation. Get a quote from Homsofadecor."
      canonicalPath="/custom-sofa-quote"
      noIndex
    >
      {/* Preload the hero image (LCP element) as AVIF, mobile size first */}
      <link
        rel="preload"
        as="image"
        href="/hero/hero-curved-sectional-800w.avif"
        imageSrcSet="/hero/hero-curved-sectional-800w.avif 800w, /hero/hero-curved-sectional-1200w.avif 1200w, /hero/hero-curved-sectional-1600w.avif 1600w"
        imageSizes="100vw"
        type="image/avif"
      />
    </SEOHead>
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Custom Sofa Quote', url: '/custom-sofa-quote' }]} />
    <ServiceSchema
      name="Custom Sofa Design & Quote"
      description="Free custom sofa design consultation and quote from Homsofadecor, made-to-order in our HBR Layout workshop, Bengaluru."
    />

    {/* HERO */}
    <section className="bg-gradient-to-b from-muted/60 to-background border-b border-border">
      <div className="container mx-auto px-4 py-10 md:py-16">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Custom Sofa Quote' }]} className="mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <p className="inline-flex items-center gap-2 bg-card border border-border px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest text-secondary mb-5">
              Made-to-Order · HBR Layout Workshop
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground leading-tight mb-5">
              Your Sofa Should Fit Your Home - Not the Other Way Around
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-7 max-w-2xl mx-auto lg:mx-0">
              Design a custom sofa built precisely around your room dimensions, upholstery choice, cushion firmness, and family lifestyle - handcrafted in our own Bengaluru workshop.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-8">
              <Button asChild size="lg" className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <a href="#lead-form">Get My Free Custom Sofa Quote</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <a href="#gallery">See Real Sofa Styles</a>
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border max-w-xl mx-auto lg:mx-0">
              {WHY_US.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-2 text-left">
                  <Icon className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-foreground">{title}</p>
                    <p className="text-[11px] text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] lg:aspect-[4/5] rounded-2xl overflow-hidden border border-border shadow-xl bg-muted">
              <OptimizedImage
                src={PLACEHOLDER_IMAGES.hero1}
                fallback={PLACEHOLDER_IMAGES.hero1}
                alt="Custom handcrafted corner sofa by Homsofadecor"
                className="w-full h-full object-cover"
                width={1200}
                height={1500}
                loading="eager"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* REAL PRODUCT GALLERY */}
    <section id="gallery" className="py-14 md:py-20">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Design Inspiration</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-3">Popular Custom Styles</h2>
          <p className="text-muted-foreground text-sm sm:text-base">
            Every design can be built in any custom size, upholstery fabric, cushion fill, or wood leg finish.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GALLERY.map((item) => (
            <div key={item.name} className="rounded-xl overflow-hidden border border-border bg-card group">
              <div className="aspect-[4/3] overflow-hidden bg-muted">
                <OptimizedImage
                  src={item.image}
                  alt={`${item.name} by Homsofadecor`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  width={800}
                  height={600}
                />
              </div>
              <div className="p-5 space-y-3">
                <h3 className="font-heading text-lg text-foreground">{item.name}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
                <a
                  href="#lead-form"
                  className="block text-center border border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground text-xs uppercase font-semibold py-2.5 rounded-full transition-colors"
                >
                  Customise This Style
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* HOW IT WORKS */}
    <section className="py-14 md:py-20 bg-muted/40 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">Simple Step Process</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">How We Craft Your Sofa</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PROCESS.map((p, i) => (
            <div key={p.step} className="bg-card border border-border rounded-xl p-5">
              <div className="w-9 h-9 bg-secondary text-secondary-foreground rounded-full flex items-center justify-center mb-3 font-bold text-sm">
                {i + 1}
              </div>
              <h3 className="font-heading font-semibold text-foreground mb-1.5">{p.step}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        <h3 className="font-heading text-xl font-bold text-foreground mt-14 mb-5 text-center">What You Can Customise</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
          {[
            'Exact dimensions to fit your space',
            'Choice of 200+ premium fabrics and leathers',
            'Arm style, back height, and seat depth',
            'Leg material and finish (wood, metal, chrome)',
            'Foam density for your comfort preference',
            'Configuration: L-shape, U-shape, sectional, modular',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-secondary shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>

    {/* TRUST STRIP */}
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="rounded-2xl border border-secondary/30 bg-secondary/10 p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 fill-secondary text-secondary" />
              ))}
            </div>
            <p className="text-sm">
              <strong>5.0 / 5</strong> on IndiaMART · Trusted by 100+ Bengaluru homes
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-foreground">
            <ShieldCheck className="h-5 w-5 text-secondary shrink-0" />
            <span>5-year structural warranty on every custom sofa</span>
          </div>
          <a href="/customer-reviews" className="text-sm font-semibold text-secondary hover:underline whitespace-nowrap">
            Read verified reviews →
          </a>
        </div>
      </div>
    </section>

    {/* LEAD FORM */}
    <section id="lead-form" className="py-14 md:py-20 bg-muted/40 border-y border-border scroll-mt-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="bg-card border-2 border-secondary/50 rounded-2xl p-6 sm:p-10 shadow-md">
          <div className="text-center mb-8">
            <p className="inline-flex items-center gap-1.5 bg-muted border border-border px-3 py-1 rounded-full text-[11px] font-semibold text-secondary uppercase tracking-wider mb-3">
              Quick 60-Second Custom Quote
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-foreground mb-2">Design Your Custom Sofa</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Tell us what you're looking for and our design specialist will reach out with layout guidance and a quick estimate.
            </p>
          </div>

          <LeadForm
            source="Google Ads - Custom Sofa Landing Page"
            submitLabel="Get My Custom Sofa Quote"
            redirectTo="/thank-you"
            className="border-secondary/40"
            fields={[
              { name: 'name', label: 'Your Full Name', type: 'text', required: true, placeholder: 'e.g. Rahul Sharma' },
              { name: 'phone', label: 'Phone / WhatsApp Number', type: 'tel', required: true, placeholder: '10-digit number' },
              {
                name: 'category',
                label: 'Preferred Shape / Category',
                type: 'select',
                required: true,
                options: ['L-Shaped Sectional', '3-Seater', 'Sofa Cum Bed', 'Recliner', 'Custom / Other'],
                defaultValue: 'L-Shaped Sectional',
              },
              { name: 'room_dimensions', label: 'Room Dimensions (optional)', type: 'text', placeholder: 'e.g. 8ft x 6ft' },
              { name: 'notes', label: 'Fabric Preference or Notes (optional)', type: 'textarea', placeholder: 'e.g. royal blue velvet, soft seating fill…' },
            ]}
          />

          <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-2 pt-4">
            <ShieldCheck className="h-3.5 w-3.5 text-secondary" />
            100% privacy. No spam. Direct consultation from our design team.
          </p>
        </div>
      </div>
    </section>

    {/* FAQ */}
    <FaqSection faqs={FAQS} eyebrow="Got Questions?" />

    {/* FINAL CTA */}
    <div className="container mx-auto px-4">
      <CTAStrip
        variant="end"
        title="Let's create the sofa your room has been waiting for"
        body="Tell us what you have in mind and start your custom sofa journey with Homsofadecor today."
        whatsappMessage="Hi, I'd like to design a custom sofa for my home. Can you help?"
        ctaHref="#lead-form"
        ctaLabel={<>Get My Custom Sofa Quote <ArrowRight className="h-4 w-4" /></>}
      />
    </div>

  </>
);

export default CustomSofaQuoteLanding;
