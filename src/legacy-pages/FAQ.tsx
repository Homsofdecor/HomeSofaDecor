import SEOHead from '@/components/SEOHead';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Link } from '@/lib/router-compat';
import { ChevronRight } from 'lucide-react';
import { Helmet } from '@/lib/helmet-compat';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_PRIMARY_WA } from '@/config/business';

const FAQ = ({ faqs: faqsFromLoader }: { faqs?: any[] } = {}) => {
  const { data: fetchedFaqs, isLoading: isFetching } = useQuery({
    queryKey: ['faqs'],
    queryFn: async () => {
      const { data } = await supabase.from('faqs').select('*').eq('is_active', true).order('display_order');
      return data || [];
    },
    enabled: !faqsFromLoader,
  });

  const faqs = faqsFromLoader ?? fetchedFaqs;
  const isLoading = !faqsFromLoader && isFetching;

  const groups = (faqs || []).reduce<Record<string, typeof faqs>>((acc, f) => {
    const k = f.category || 'general';
    (acc[k] ||= [] as any).push(f);
    return acc;
  }, {});

  // FAQ JSON-LD - only emitted when there is at least one real question.
  // An FAQPage with an empty mainEntity is invalid structured data.
  const faqEntities = (faqs || [])
    .filter(f => f?.question && f?.answer)
    .map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    }));
  const faqLd = faqEntities.length
    ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqEntities }
    : null;

  return (
    <>
      <SEOHead
        title="Sofa FAQs - Pricing, Delivery, Warranty | HomSofaDecor"
        description="Answers to common questions about custom sofa cost in Bangalore, materials, delivery time, warranty & showroom visits."
        keywords="custom sofa cost bangalore, sofa delivery time, sofa warranty, homsofadecor faq"
        canonicalPath="/faq"
      />
      {faqLd && (
        <Helmet><script type="application/ld+json">{JSON.stringify(faqLd)}</script></Helmet>
      )}

      <section className="py-8 sm:py-14">
        <div className="container mx-auto px-4 max-w-3xl">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">FAQ</span>
          </nav>

          <div className="text-center mb-11">
            <p className="text-secondary font-semibold tracking-[0.22em] text-[11px] mb-2.5 uppercase">Got Answers?</p>
            <h1 className="font-heading text-3xl md:text-[42px] font-semibold leading-tight text-foreground mb-3 text-balance">Frequently Asked Questions</h1>
            <span className="mx-auto mb-4 block h-px w-12 bg-secondary/60" aria-hidden="true" />
            <p className="text-muted-foreground">Everything you need to know about HOMSOFADECOR.</p>
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : (
            Object.entries(groups).map(([cat, list]) => (
              <div key={cat} className="mb-9">
                <h2 className="font-heading text-xl font-semibold text-foreground capitalize mb-4 flex items-center gap-2.5">
                  <span className="h-4 w-0.5 rounded-full bg-secondary" aria-hidden="true" />
                  {cat}
                </h2>
                <Accordion type="single" collapsible className="w-full space-y-3">
                  {list!.map(f => (
                    <AccordionItem
                      key={f.id}
                      value={f.id}
                      className="rounded-xl border border-border/70 bg-card px-5 sm:px-6 shadow-none border-b transition-shadow data-[state=open]:shadow-[0_14px_35px_-24px_rgba(24,46,36,0.45)]"
                    >
                      <AccordionTrigger className="text-left font-body text-[15px] sm:text-base font-semibold text-foreground hover:no-underline py-4 sm:py-5 hover:text-primary [&[data-state=open]]:text-primary">{f.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground text-sm sm:text-[15px] leading-relaxed pb-5 whitespace-pre-line">{f.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))
          )}

          <div className="mt-10 text-center rounded-2xl border border-border/70 bg-card p-7 shadow-[0_18px_45px_-34px_rgba(24,46,36,0.45)]">
            <p className="font-heading text-xl font-semibold text-foreground mb-1.5">Didn't find your answer?</p>
            <p className="text-sm text-muted-foreground mb-5">Reach out and we'll respond within hours.</p>
            <div className="flex flex-wrap gap-3 justify-center text-sm">
              <a href={`https://wa.me/${PHONE_PRIMARY_WA}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-primary text-primary-foreground font-medium px-5 py-2.5 hover:bg-primary/90 transition-colors">Chat on WhatsApp</a>
              <Link to="/contact" className="rounded-full border border-primary/25 text-primary font-medium px-5 py-2.5 hover:bg-primary hover:text-primary-foreground transition-colors">Contact Form</Link>
              <a href={`tel:${PHONE_PRIMARY_TEL}`} className="rounded-full border border-primary/25 text-primary font-medium px-5 py-2.5 hover:bg-primary hover:text-primary-foreground transition-colors">{PHONE_PRIMARY}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQ;
