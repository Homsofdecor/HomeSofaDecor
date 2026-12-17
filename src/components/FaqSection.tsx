import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { FAQSchema } from '@/components/SchemaMarkup';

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
    <section className={`py-14 sm:py-20 ${className}`}>
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-9">
          {eyebrow && (
            <p className="text-secondary font-semibold tracking-[0.22em] text-[11px] uppercase mb-2.5">{eyebrow}</p>
          )}
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-foreground text-balance">
            {title}
          </h2>
          <span className="mx-auto mt-4 block h-px w-12 bg-secondary/60" aria-hidden="true" />
        </div>
        <Accordion type="single" collapsible className="w-full space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-xl border border-border/70 bg-card px-5 sm:px-6 shadow-none transition-shadow data-[state=open]:shadow-[0_14px_35px_-24px_rgba(24,46,36,0.45)] border-b"
            >
              <AccordionTrigger className="text-left font-body text-[15px] sm:text-base font-semibold text-foreground hover:no-underline py-4 sm:py-5 hover:text-primary [&[data-state=open]]:text-primary">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground text-sm sm:text-[15px] leading-relaxed pb-5">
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
