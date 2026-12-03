import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQSchema } from '@/components/SchemaMarkup';
import { HelpCircle } from 'lucide-react';

export interface FaqItem {
  q: string;
  a: string;
}

interface FaqSectionProps {
  faqs: FaqItem[];
  title?: string;
  eyebrow?: string;
  /** Emit matching FAQPage JSON-LD. Default true. */
  emitSchema?: boolean;
  className?: string;
}

/**
 * Visible FAQ accordion + matching FAQPage JSON-LD.
 * Content is rendered in the React tree on first paint so JS-executing
 * crawlers see the Q&A in the DOM.
 */
const FaqSection = ({
  faqs,
  title = 'Frequently Asked Questions',
  eyebrow,
  emitSchema = true,
  className = '',
}: FaqSectionProps) => {
  if (!faqs || faqs.length === 0) return null;
  return (
    <section className={`py-12 sm:py-16 ${className}`}>
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-8">
          {eyebrow && (
            <p className="text-secondary font-semibold tracking-widest text-xs uppercase mb-2">{eyebrow}</p>
          )}
          <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground flex items-center justify-center gap-2">
            <HelpCircle className="h-6 w-6 text-secondary" aria-hidden="true" />
            {title}
          </h2>
        </div>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-heading text-base sm:text-lg">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
      {emitSchema && <FAQSchema faqs={faqs} />}
    </section>
  );
};

export default FaqSection;