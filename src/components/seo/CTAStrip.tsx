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
  const primaryClassName = `inline-flex items-center justify-center gap-2 rounded-full font-semibold px-6 py-3 text-sm transition-all duration-200 active:scale-[0.98] ${
    isEnd
      ? 'bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-lg shadow-black/20'
      : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm'
  }`;

  return (
    <section
      className={`my-12 rounded-3xl overflow-hidden relative ${
        isEnd
          ? 'bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] text-primary-foreground'
          : 'bg-card border border-border/70 shadow-[0_18px_50px_-32px_rgba(24,46,36,0.45)]'
      }`}
    >
      {isEnd && (
        <>
          <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[hsl(36_55%_55%)]/15 blur-2xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-[hsl(36_55%_55%)]/10 blur-2xl" aria-hidden="true" />
        </>
      )}
      <div className="relative px-6 py-9 md:px-10 md:py-11 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="max-w-xl">
          <span className={`block h-px w-10 mb-4 ${isEnd ? 'bg-[hsl(36_60%_68%)]' : 'bg-secondary/70'}`} aria-hidden="true" />
          <h3 className={`font-heading text-2xl md:text-3xl font-semibold mb-2.5 text-balance ${isEnd ? 'text-primary-foreground' : 'text-foreground'}`}>
            {title || defaultTitle}
          </h3>
          <p className={`text-sm md:text-[15px] leading-relaxed ${isEnd ? 'text-primary-foreground/80' : 'text-muted-foreground'}`}>
            {body || defaultBody}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent(whatsappMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="whatsapp"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1FA855] hover:bg-[#179149] text-white font-semibold px-6 py-3 text-sm transition-all duration-200 shadow-lg shadow-black/15 active:scale-[0.98]"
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
