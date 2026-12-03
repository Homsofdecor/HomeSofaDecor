import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { BreadcrumbSchema, FurnitureStoreSchema } from '@/components/SchemaMarkup';
import CTAStrip from '@/components/seo/CTAStrip';
import { Link } from '@/lib/router-compat';
import { MapPin, Hammer, Heart, ShieldCheck } from 'lucide-react';
import { ADDRESS_FULL, GOOGLE_MAPS_URL, HOURS } from '@/config/business';

const AboutHomsofadecor = () => (
  <>
    <SEOHead
      title="About Homsofadecor - Custom Sofa Makers in Bengaluru"
      description="Homsofadecor crafts custom sofas in HBR Layout, Bengaluru. Made-to-order, premium materials, direct from workshop. Meet our team, see our process."
      canonicalPath="/about-homsofadecor"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'About Homsofadecor', url: '/about-homsofadecor' }]} />
    <FurnitureStoreSchema />

    <section className="bg-gradient-to-br from-primary/5 via-background to-secondary/5 border-b border-border">
      <div className="container mx-auto px-4 py-10 md:py-14 max-w-4xl">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About Homsofadecor' }]} className="mb-5" />
        <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-3">Our Story · Bengaluru</p>
        <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-5">
          Premium custom sofas, built in Bengaluru by makers who care
        </h1>
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
          Homsofadecor is an HBR Layout-based custom sofa workshop. We build every sofa to order - your dimensions, your fabric, your finish - in our own workshop in north-east Bengaluru. No franchise, no middleman, no shortcuts.
        </p>
      </div>
    </section>

    <article className="container mx-auto px-4 py-10 md:py-14 max-w-4xl prose prose-slate dark:prose-invert prose-headings:font-heading prose-h2:text-2xl md:prose-h2:text-3xl prose-h2:font-bold prose-h2:mt-10 prose-h2:mb-4 prose-p:text-muted-foreground prose-p:leading-relaxed prose-a:text-secondary prose-a:no-underline hover:prose-a:underline">
      <h2>Why we exist</h2>
      <p>Walk into any sofa showroom in Bengaluru and you'll see the same six models in four colours. Most are imported from large factories, sold through franchise stores, and marked up 2-3x. The fabric grade and foam density are often a mystery. When the sofa sags in 18 months, the showroom shrugs.</p>
      <p>We started Homsofadecor to do this differently. Every sofa we ship is made-to-order in our own HBR Layout workshop. You pick the size, fabric, foam grade, leg style. You can visit while it's being built. And when it needs re-cushioning in five years, you call the same workshop that made it - not a call centre.</p>

      <h2>What makes a Homsofadecor sofa different</h2>
      <div className="not-prose grid sm:grid-cols-2 gap-4 my-8">
        <div className="rounded-xl border border-border bg-card p-5">
          <Hammer className="h-6 w-6 text-secondary mb-3" />
          <h3 className="font-heading font-semibold mb-1">Made-to-order, not warehouse stock</h3>
          <p className="text-sm text-muted-foreground">Every sofa is built after you order. No stale stock, no compromise sizes.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <ShieldCheck className="h-6 w-6 text-secondary mb-3" />
          <h3 className="font-heading font-semibold mb-1">Transparent specs</h3>
          <p className="text-sm text-muted-foreground">Wood species, foam density, fabric grade - on every quote, no surprises.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <MapPin className="h-6 w-6 text-secondary mb-3" />
          <h3 className="font-heading font-semibold mb-1">HBR Layout workshop</h3>
          <p className="text-sm text-muted-foreground">Visit any day to see where your sofa is built. Same building as our showroom.</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <Heart className="h-6 w-6 text-secondary mb-3" />
          <h3 className="font-heading font-semibold mb-1">Lifetime service</h3>
          <p className="text-sm text-muted-foreground">Re-cushioning, re-upholstery, frame repair - one call to the maker.</p>
        </div>
      </div>

      <h2>Our craftsmanship philosophy</h2>
      <p>We believe a sofa should outlast its first owner. That means kiln-dried hardwood frames (not particle board), 32-density HR foam at minimum (not the 24D padding used by big-box stores), sinuous-spring or webbing suspension that resists sag, and removable cushion covers you can actually wash. Read more about our <Link to="/our-craftsmanship">manufacturing process</Link>.</p>

      <h2>Where we source materials</h2>
      <p>Frame wood comes from Karnataka and Kerala mill partners we have worked with for years. HR foam is sourced from established Bengaluru suppliers with consistent density. Fabrics come from leading Indian textile mills (Bharat, Raymond Linen, Welspun) and select imports from Turkey and China for premium velvet and leather. We disclose every supplier on request.</p>

      <h2>Bengaluru areas we serve</h2>
      <p>We deliver and install free across all BBMP areas - HBR Layout, Whitefield, Sarjapur, Hebbal, Electronic City, HSR, Koramangala, Indiranagar, Jayanagar, Malleswaram, and 40+ more localities. See full <Link to="/sofa-delivery-bangalore-areas">Bengaluru delivery coverage</Link>. We also ship across Karnataka and pan-India through trusted transport partners.</p>

      <h2>Our HBR Layout showroom</h2>
      <p>The showroom at <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer"><strong>{ADDRESS_FULL}</strong></a> displays 30+ live sofa models, 300+ fabric swatches, and the active workshop is right behind it. Walk in any day - Monday to Saturday {HOURS.monSat.label}, Sunday {HOURS.sunday.label}. <Link to="/book-showroom-visit">Book a slot</Link> if you want our designer free for you.</p>

      <h2>Meet the founder</h2>
      <p><strong>Shoaib Khan</strong> founded Homsofadecor to bring transparent, craftsperson-direct sofa-making to Bengaluru homes. With a hands-on background in upholstery and custom furniture, he leads the design and quality team personally. <Link to="/shoaib-khan-founder">Read more about Shoaib</Link>.</p>
    </article>

    <div className="container mx-auto px-4 max-w-4xl pb-16">
      <CTAStrip variant="end" />
    </div>
  </>
);

export default AboutHomsofadecor;