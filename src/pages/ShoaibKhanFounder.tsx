import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { BreadcrumbSchema, PersonSchema } from '@/components/SchemaMarkup';
import CTAStrip from '@/components/seo/CTAStrip';
import { Link } from '@/lib/router-compat';
import { Linkedin } from 'lucide-react';

const ShoaibKhanFounder = () => (
  <>
    <SEOHead
      title="Shoaib Khan - Founder, Homsofadecor Bengaluru"
      description="Shoaib Khan is the founder of Homsofadecor, a custom sofa workshop in HBR Layout Bengaluru. Read about his background in upholstery and design philosophy."
      canonicalPath="/shoaib-khan-founder"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'About Homsofadecor', url: '/about-homsofadecor' }, { name: 'Shoaib Khan', url: '/shoaib-khan-founder' }]} />
    <PersonSchema
      name="Shoaib Khan"
      jobTitle="Founder & CEO, Homsofadecor"
      sameAs={['https://www.linkedin.com/in/shoaib-khan-429858317/']}
      knowsAbout={['sofa design', 'upholstery', 'custom furniture manufacturing', 'interior design']}
    />

    <section className="container mx-auto px-4 py-10 md:py-14 max-w-4xl">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About', href: '/about-homsofadecor' }, { name: 'Shoaib Khan' }]} className="mb-5" />

      <div className="grid md:grid-cols-[260px_1fr] gap-8 items-start mb-10">
        <div className="rounded-2xl overflow-hidden bg-muted aspect-square flex items-center justify-center border border-border">
          <div className="text-center p-6 text-muted-foreground text-sm">
            <div className="font-heading text-4xl font-bold text-foreground mb-2">SK</div>
            <span>Shoaib Khan</span>
          </div>
        </div>
        <div>
          <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-3">Founder · Homsofadecor</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold leading-tight mb-3">Shoaib Khan</h1>
          <p className="text-lg text-muted-foreground mb-4">Founder &amp; CEO · HBR Layout, Bengaluru</p>
          <a
            href="https://www.linkedin.com/in/shoaib-khan-429858317/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card hover:bg-muted px-4 py-2 text-sm font-medium"
            data-cta="linkedin_click"
          >
            <Linkedin className="h-4 w-4" /> Connect on LinkedIn
          </a>
        </div>
      </div>

      <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-heading prose-h2:text-2xl prose-h2:font-bold prose-p:text-muted-foreground prose-a:text-secondary prose-a:no-underline hover:prose-a:underline">
        <h2>Background</h2>
        <p>Shoaib Khan started Homsofadecor to bring craftsperson-direct sofa-making to Bengaluru homes. With over 10 years of hands-on experience in upholstery and custom furniture - working alongside frame carpenters, foam cutters, and master upholsterers - Shoaib personally oversees design and quality control at the HBR Layout workshop.</p>

        <h2>Design philosophy</h2>
        <p>"A sofa is a 10-year purchase. It deserves more thought than five minutes in a showroom. What looks good at delivery should still feel good after a thousand evenings." Shoaib's philosophy is built on three convictions:</p>
        <ul>
          <li><strong>Honest materials.</strong> Kiln-dried hardwood, named foam density, named fabric grade. No hidden particle board, no mystery cushioning.</li>
          <li><strong>Made to fit, not made to stock.</strong> Every sofa is sized to the room, not the warehouse.</li>
          <li><strong>Direct relationships.</strong> No franchise layer between buyer and maker means honest quotes and lifetime serviceability.</li>
        </ul>

        <h2>What makes a Homsofadecor sofa different</h2>
        <p>Shoaib personally signs off the spec on every order above ₹40,000, walks the workshop floor every day, and is reachable on WhatsApp for any post-delivery issue. The workshop deliberately runs at a scale where no order is "just another job", while still buying premium materials in enough volume to keep them affordable.</p>

        <h2>Areas of expertise</h2>
        <ul>
          <li>Custom sofa design for Indian living rooms</li>
          <li>Hand and machine upholstery (leather, velvet, fabric)</li>
          <li>Frame construction and joinery</li>
          <li>Interior design coordination for residential clients</li>
          <li>Commercial seating for cafés, hotels, and offices</li>
        </ul>

        <h2>Get in touch</h2>
        <p>Shoaib is available for design consultations at the HBR Layout showroom and over WhatsApp. <Link to="/book-showroom-visit">Book a visit</Link>, <Link to="/request-quote">request a quote</Link>, or read more about <Link to="/about-homsofadecor">Homsofadecor</Link> and <Link to="/our-craftsmanship">our craftsmanship process</Link>.</p>
      </article>

      <div className="mt-12">
        <CTAStrip variant="end" />
      </div>
    </section>
  </>
);

export default ShoaibKhanFounder;