import { Link } from '@/lib/router-compat';
import { MessageCircle, Calendar, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { PHONE_PRIMARY_WA } from '@/config/business';

interface CTAStripProps {
  variant?: 'mid' | 'end';
  title?: string;
  body?: string;
  whatsappMessage?: string;
  /**
   * Override the primary button's destination - e.g. "#lead-form" to scroll
   * to a form already on the page instead of navigating to /request-quote.
   * Renders as a plain anchor (not the router Link) so hash targets work.
   */
  ctaHref?: string;
  ctaLabel?: ReactNode;
}

const CTAStrip = ({
  variant = 'mid',
  title,
  body,
  whatsappMessage = "Hi, I'm interested in a custom sofa from Homsofadecor. Can you share details?",
  ctaHref,
  ctaLabel,
}: CTAStripProps) => {
  const isEnd = variant === 'end';
  const defaultTitle = isEnd
    ? 'Ready to design your sofa?'
    : 'Visit our HBR Layout showroom';
  const defaultBody = isEnd
    ? 'Request a free quote with fabric samples, or speak with our design team on WhatsApp now.'
    : 'Feel the fabric, test the cushioning, and see live models. Walk-ins welcome 7 days a week.';
  const primaryLabel = ctaLabel ?? (isEnd
    ? (<>Request a Quote <ArrowRight className="h-4 w-4" /></>)
    : (<><Calendar className="h-4 w-4" /> Book Showroom Visit</>));
  const primaryClassName = `inline-flex items-center justify-center gap-2 rounded-full font-medium px-5 py-3 text-sm transition-colors ${
    isEnd ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-primary-foreground hover:bg-primary/90'
  }`;

  return (
    <section className={`my-10 rounded-2xl overflow-hidden ${isEnd ? 'bg-gradient-to-br from-primary to-primary/80 text-primary-foreground' : 'bg-secondary/10 border border-secondary/30'}`}>
      <div className="px-6 py-8 md:px-10 md:py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div className="max-w-xl">
          <h3 className={`font-heading text-xl md:text-2xl font-bold mb-2 ${isEnd ? 'text-primary-foreground' : 'text-foreground'}`}>
            {title || defaultTitle}
          </h3>
          <p className={`text-sm md:text-base ${isEnd ? 'text-primary-foreground/85' : 'text-muted-foreground'}`}>
            {body || defaultBody}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent(whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="whatsapp"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 hover:bg-green-500 text-white font-medium px-5 py-3 text-sm transition-colors shadow-lg shadow-green-600/30"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
          {ctaHref ? (
            <a href={ctaHref} className={primaryClassName}>{primaryLabel}</a>
          ) : (
            <Link to={isEnd ? '/request-quote' : '/book-showroom-visit'} className={primaryClassName}>
              {primaryLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default CTAStrip;