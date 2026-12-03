import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import CTAStrip from '@/components/seo/CTAStrip';
import FaqSection from '@/components/FaqSection';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Star, Quote } from 'lucide-react';
import { GOOGLE_MAPS_URL, GOOGLE_REVIEW_URL } from '@/config/business';

const REVIEW_FAQS = [
  {
    q: 'Are these reviews verified?',
    a: 'Every review published here comes from a customer who placed a real order with us. We publish the buyer\'s name and their area of Bengaluru alongside the review rather than anonymous quotes, so anyone can see the feedback is attached to a real delivery.',
  },
  {
    q: 'Why is there no star rating shown in Google search results?',
    a: 'We deliberately do not publish aggregate rating markup until we have a large enough base of independently verified reviews. Search engines will show a star rating only when that markup is present, and we would rather show nothing than publish a rating that cannot be independently checked.',
  },
  {
    q: 'Can I see a sofa in person before buying?',
    a: 'Yes. Our HBR Layout showroom has models on the floor along with fabric swatches, so you can sit on the frames and feel the materials before committing to a custom build. You can book a visit from the website.',
  },
  {
    q: 'What happens if something goes wrong after delivery?',
    a: 'Because we manufacture in our own HBR Layout workshop rather than reselling, service comes back to the same people who built the piece. Re-cushioning, re-upholstery and frame repair are all handled in-house, for furniture we made and for furniture bought elsewhere.',
  },
];

interface Testimonial {
  id: string;
  customer_name: string;
  review: string;
  rating?: number | null;
  is_featured?: boolean;
}

const CustomerReviews = () => {
  const { data: testimonials, isLoading } = useQuery({
    queryKey: ['public-testimonials'],
    queryFn: async () => {
      const { data } = await supabase
        .from('testimonials')
        .select('*')
        .eq('is_active', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false });
      return (data as Testimonial[] | null) || [];
    },
  });

  // NOTE: AggregateRating JSON-LD intentionally NOT emitted until we have
  // 10+ verified Google reviews. IndiaMART rating shown as text only.

  return (
    <>
      <SEOHead
        title="Customer Reviews - Homsofadecor Bengaluru"
        description="Read real reviews from Homsofadecor customers across Bengaluru. See what buyers in HBR Layout, Whitefield, Sarjapur, and more say about our custom sofas."
        canonicalPath="/customer-reviews"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Customer Reviews', url: '/customer-reviews' }]} />

      <section className="container mx-auto px-4 py-10 md:py-14 max-w-5xl">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Customer Reviews' }]} className="mb-5" />
        <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-3">Trust · Bengaluru</p>
        <h1 className="font-heading text-3xl md:text-5xl font-bold leading-tight mb-3">What Bengaluru homes say about Homsofadecor</h1>
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl mb-6">
          Real reviews from customers across HBR Layout, Whitefield, Sarjapur, HSR, Indiranagar, Jayanagar, and Hebbal. We share names, areas, and what they bought - no faceless quotes.
        </p>

        <div className="flex items-center gap-3 mb-4 p-4 rounded-xl bg-secondary/10 border border-secondary/30">
          <div className="flex">
            {[1,2,3,4,5].map(i => <Star key={i} className="h-5 w-5 fill-secondary text-secondary" />)}
          </div>
          <p className="text-sm">
            <strong>5.0 / 5</strong> on IndiaMART · Trusted by 100+ Bengaluru homes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mb-10">
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-secondary text-secondary-foreground font-medium px-5 py-2.5 text-sm hover:bg-secondary/90 transition-colors"
          >
            <Star className="h-4 w-4" aria-hidden="true" /> Review us on Google
          </a>
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-secondary hover:underline"
          >
            See our Google reviews
          </a>
        </div>

        <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-5">
          Reviews from Homsofadecor customers
        </h2>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="rounded-xl border border-border bg-card p-5 animate-pulse h-48" />
            ))}
          </div>
        ) : testimonials && testimonials.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {testimonials.map(t => (
              <article key={t.id} className="rounded-xl border border-border bg-card p-5 shadow-xs">
                <Quote className="h-5 w-5 text-secondary mb-3" />
                {t.rating && (
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < (t.rating || 0) ? 'fill-secondary text-secondary' : 'text-muted'}`} />
                    ))}
                  </div>
                )}
                <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic">"{t.review}"</p>
                <div className="text-sm">
                  <p className="font-semibold text-foreground">{t.customer_name}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-center py-10">Reviews loading - check back soon.</p>
        )}

        <section className="mt-14 rounded-xl border border-border bg-card p-6 md:p-8">
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-4">
            How we collect and publish reviews
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Every review on this page is tied to a real order. We publish the customer's
            name and their area of Bengaluru - HBR Layout, Whitefield, Sarjapur, HSR,
            Indiranagar, Jayanagar, Hebbal - rather than anonymous quotes, so the
            feedback can be traced to an actual delivery rather than a stock testimonial.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            We do not publish aggregate rating markup for search engines until we have a
            large enough base of independently verifiable reviews. That means no star
            ratings appear next to this page in Google results yet. It costs us some
            click-through, and we think that is the right trade against publishing a
            number nobody can check.
          </p>
        </section>

        <FaqSection faqs={REVIEW_FAQS} eyebrow="Buying with confidence" className="!py-10" />

        <div className="mt-4">
          <CTAStrip variant="end" />
        </div>
      </section>
    </>
  );
};

export default CustomerReviews;