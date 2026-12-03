import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { BreadcrumbSchema, ServiceSchema } from '@/components/SchemaMarkup';
import CTAStrip from '@/components/seo/CTAStrip';
import ComparisonTable from '@/components/seo/ComparisonTable';
import { Link } from '@/lib/router-compat';

const OurCraftsmanship = () => (
  <>
    <SEOHead
      title="Our Craftsmanship - How Homsofadecor Builds a Sofa"
      description="See how Homsofadecor builds custom sofas in HBR Layout: kiln-dried hardwood, sinuous suspension, 32D foam, hand-finished upholstery, multi-stage QC."
      canonicalPath="/our-craftsmanship"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Our Craftsmanship', url: '/our-craftsmanship' }]} />
    <ServiceSchema name="Custom Sofa Craftsmanship" description="Multi-stage sofa manufacturing process: frame, suspension, foam, upholstery, finishing, and quality control - all done in our HBR Layout workshop." />

    <section className="container mx-auto px-4 py-10 md:py-14 max-w-4xl">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Our Craftsmanship' }]} className="mb-5" />
      <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-3">Craftsmanship · Bengaluru</p>
      <h1 className="font-heading text-3xl md:text-5xl font-bold leading-tight mb-5">How we build a sofa that lasts</h1>
      <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-10">
        A sofa is structure first, comfort second, finish third. Skip any of those and the piece sags, squeaks, or wears out in under three years. Here is what happens in our HBR Layout workshop, stage by stage.
      </p>

      <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-heading prose-h2:text-2xl prose-h2:font-bold prose-h2:mt-10 prose-h2:mb-4 prose-p:text-muted-foreground prose-a:text-secondary prose-a:no-underline hover:prose-a:underline">
        <h2>1. The frame - kiln-dried hardwood, mortise-and-tenon joinery</h2>
        <p>The frame is the skeleton. It must take the weight of three adults for ten years without flexing. We use kiln-dried hardwood (teak, sheesham, or rubberwood depending on grade) - kiln-drying removes moisture so the wood does not warp in Bengaluru's humidity. Joints are mortise-and-tenon at the corners, reinforced with glued corner blocks. Cheaper sofas use staple-joined plywood that loosens within a year.</p>

        <h2>2. Suspension - sinuous, webbing, or eight-way hand-tied</h2>
        <p>The suspension is what holds you up. Three common options:</p>
        <ul>
          <li><strong>Sinuous (S-spring)</strong> - heavy-gauge steel zigzag springs. Most durable, best for daily use. Our default.</li>
          <li><strong>Elastic webbing</strong> - polyester webbing stretched across the frame. Softer, lighter, lower cost.</li>
          <li><strong>Eight-way hand-tied</strong> - traditional coil springs tied in eight directions by hand. Heirloom grade, 30+ year life.</li>
        </ul>
        <p>Avoid sofas that hide their suspension - it's usually because there isn't any.</p>

        <h2>3. Foam - density matters more than thickness</h2>
        <p>Foam density (kg/m³) determines how long a cushion holds its shape:</p>
        <ul>
          <li><strong>24D</strong> - back cushions only. Sags in seats within a year.</li>
          <li><strong>32D HR</strong> - our standard seat density. 8-10 year life.</li>
          <li><strong>40D HR</strong> - firmer, premium tier. 12+ year life.</li>
          <li><strong>Memory-foam top layer</strong> - 1-inch overlay on HR base. Premium comfort, no sag.</li>
        </ul>
        <p>Branded showrooms rarely tell you the density of what you're sitting on. We print it on every quote.</p>

        <h2>4. Fabric sourcing</h2>
        <p>Our fabric library includes 300+ swatches across:</p>
        <ul>
          <li>Velvet (Indian and Turkish)</li>
          <li>Top-grain leather (Italian and Indian)</li>
          <li>Leatherette / faux leather (PU and PVC blends)</li>
          <li>Cotton and linen weaves</li>
          <li>Polyester chenille and jacquard</li>
        </ul>
        <p>Each fabric has a rub-count rating (Martindale or Wyzenbeek) - we share it on request so you can match the fabric to expected use intensity. Fabric for offices and cafés needs 40,000+ rubs; home fabrics typically 20,000+.</p>

        <h2>5. Hand-finishing &amp; upholstery</h2>
        <p>Once the frame is foamed and the fabric is cut, the upholstery team takes over. Cushions are zippered and stuffed to specification. The body fabric is hand-stretched and stapled with non-corrosive staples. Piping, button-tufting, and contrast stitching are applied by hand. A 3-seater sofa takes one upholsterer 6-9 hours from cut to finish.</p>

        <h2>6. Quality checks</h2>
        <p>Before any sofa leaves the workshop it passes a 12-point QC:</p>

        <ComparisonTable
          caption="12-point quality check before dispatch"
          headers={['#', 'Check', 'Pass criteria']}
          rows={[
            ['1', 'Frame stability', 'No flex when pressed at corners'],
            ['2', 'Joinery', 'Glue cured, no visible gaps'],
            ['3', 'Suspension', 'Even tension, no sag under 30kg test'],
            ['4', 'Cushion fill', 'Density matches spec; no lumps'],
            ['5', 'Cushion fit', 'Snug; zips run clean'],
            ['6', 'Fabric pattern', 'Aligned at seams; no skew'],
            ['7', 'Stitching', 'Straight; no skipped stitches'],
            ['8', 'Piping &amp; buttons', 'Secure; even spacing'],
            ['9', 'Legs', 'Level on flat surface; bolts tight'],
            ['10', 'Finish polish', 'No drips; consistent sheen'],
            ['11', 'Cleanliness', 'No glue residue, no stray threads'],
            ['12', 'Photo approval', 'Customer signs off finished photos'],
          ]}
        />

        <h2>7. Delivery and lifetime care</h2>
        <p>Our own delivery team carries the sofa to your room and assembles it in-place. They walk you through care: vacuum weekly, rotate cushions monthly, and call us for any issue. Re-cushioning (typically year 5-6) and re-upholstery (year 8-10) are available at cost-only rates for Homsofadecor sofas, forever.</p>
      </article>

      <div className="mt-12">
        <CTAStrip variant="end" />
      </div>

      <div className="mt-10 p-6 rounded-xl bg-muted/40 border border-border">
        <h3 className="font-heading text-lg font-semibold mb-3 text-foreground">Explore more</h3>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <li><Link to="/about-homsofadecor" className="text-secondary hover:underline">→ About Homsofadecor</Link></li>
          <li><Link to="/shoaib-khan-founder" className="text-secondary hover:underline">→ Meet the founder</Link></li>
          <li><Link to="/custom-sofa-manufacturers-bengaluru" className="text-secondary hover:underline">→ Custom sofa process</Link></li>
          <li><Link to="/customer-reviews" className="text-secondary hover:underline">→ Customer reviews</Link></li>
        </ul>
      </div>
    </section>
  </>
);

export default OurCraftsmanship;