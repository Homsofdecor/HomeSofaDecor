import SEOHead from '@/components/SEOHead';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Link } from '@/lib/router-compat';
import { ChevronRight, HelpCircle } from 'lucide-react';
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

      <section className="py-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">FAQ</span>
          </nav>

          <div className="text-center mb-10">
            <HelpCircle className="h-10 w-10 text-secondary mx-auto mb-3" />
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">Frequently Asked Questions</h1>
            <p className="text-muted-foreground">Everything you need to know about HOMSOFADECOR.</p>
          </div>

          {isLoading ? (
            <p className="text-center text-muted-foreground">Loading...</p>
          ) : (
            Object.entries(groups).map(([cat, list]) => (
              <div key={cat} className="mb-8">
                <h2 className="font-heading text-xl font-semibold text-foreground capitalize mb-3">{cat}</h2>
                <Accordion type="single" collapsible className="border border-border rounded-lg divide-y divide-border">
                  {list!.map(f => (
                    <AccordionItem key={f.id} value={f.id} className="px-4 border-0">
                      <AccordionTrigger className="text-left hover:no-underline">{f.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground whitespace-pre-line">{f.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))
          )}

          <div className="mt-10 text-center bg-muted/40 rounded-lg p-6">
            <p className="text-foreground font-medium mb-2">Didn't find your answer?</p>
            <p className="text-sm text-muted-foreground mb-4">Reach out and we'll respond within hours.</p>
            <div className="flex flex-wrap gap-3 justify-center text-sm">
              <a href={`https://wa.me/${PHONE_PRIMARY_WA}`} target="_blank" rel="noopener noreferrer" className="text-secondary font-semibold hover:underline">Chat on WhatsApp</a>
              <span className="text-border">·</span>
              <Link to="/contact" className="text-secondary font-semibold hover:underline">Contact Form</Link>
              <span className="text-border">·</span>
              <a href={`tel:${PHONE_PRIMARY_TEL}`} className="text-secondary font-semibold hover:underline">{PHONE_PRIMARY}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default FAQ;
