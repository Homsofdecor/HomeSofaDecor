import { Link } from '@/lib/router-compat';
import { useEffect } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { track } from '@/lib/analytics';
import { HOURS_SUMMARY, PHONE_PRIMARY_WA } from '@/config/business';

const WHATSAPP_URL = `https://wa.me/${PHONE_PRIMARY_WA}?text=` + encodeURIComponent("Hi, I just submitted an enquiry on Homsofadecor. Can we continue here?");

const ThankYou = () => {
  // Every lead form on the site redirects here only after a confirmed
  // successful submission (LeadForm confirms the lead was captured first) - so this is the
  // correct, single place to fire the conversion event for GTM / Google Ads,
  // rather than each form pushing it optimistically before send confirms.
  // Keeping the existing raw dataLayer push as-is (it may already be wired
  // to a working GTM trigger we can't see from here - see CLIENT-INPUTS.md
  // on GTM access) and adding track.lead() alongside it, the same call
  // FloatingEnquiry's own confirmed-success path now uses too, so both of
  // the site's lead-capture flows fire an identical, self-contained event
  // instead of two different ones.
  useEffect(() => {
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'lead_submit' });
    track.lead();
  }, []);

  return (
  <>
    <SEOHead
      title="Thank You - Homsofadecor"
      description="Thank you for reaching out to Homsofadecor. Our team will respond within a few hours."
      canonicalPath="/thank-you"
      noIndex
    />
    <section className="container mx-auto px-4 py-16 md:py-24 max-w-2xl text-center">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-secondary/15 mb-6">
        <CheckCircle2 className="h-10 w-10 text-secondary" />
      </div>
      <h1 className="font-heading text-3xl md:text-4xl font-bold mb-3">Thank you - we've got your details</h1>
      <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8">
        Our design team will reach out within a few hours during business hours ({HOURS_SUMMARY}). For urgent queries, message us directly on WhatsApp.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-cta="whatsapp"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 hover:bg-green-500 text-white font-medium px-6 py-3 text-sm shadow-md"
        >
          <MessageCircle className="h-4 w-4" /> Continue on WhatsApp
        </a>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card hover:bg-muted text-foreground font-medium px-6 py-3 text-sm"
        >
          Back to home
        </Link>
      </div>

      <div className="text-left bg-muted/40 border border-border rounded-2xl p-6">
        <h2 className="font-heading text-lg font-semibold mb-3">While you wait, explore:</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
          <li><Link to="/gallery" className="text-secondary hover:underline">→ Customer installations gallery</Link></li>
          <li><Link to="/blog" className="text-secondary hover:underline">→ Sofa buying &amp; care guides</Link></li>
          <li><Link to="/sofa-set-price-bengaluru" className="text-secondary hover:underline">→ Full 2026 price guide</Link></li>
          <li><Link to="/our-craftsmanship" className="text-secondary hover:underline">→ How we build our sofas</Link></li>
          <li><Link to="/sofa-sets-bengaluru" className="text-secondary hover:underline">→ Sofa sets in Bengaluru</Link></li>
          <li><Link to="/l-shape-sofa-bengaluru" className="text-secondary hover:underline">→ L-shape sofa options</Link></li>
        </ul>
      </div>
    </section>
  </>
  );
};

export default ThankYou;