import { useEffect } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { track } from '@/lib/analytics';
import {
  ADS_CONVERSION_SEND_TO,
  HOURS_SUMMARY,
  PHONE_PRIMARY,
  PHONE_PRIMARY_TEL,
  PHONE_PRIMARY_WA,
} from '@/config/business';

const WA_URL = `https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent('Hi, I just sent an enquiry from your website. Can we continue here?')}`;
const FIRED_KEY = 'hsd_ads_lead_fired';

/**
 * Thank-you page for the Google Ads landing pages. The Google Ads
 * "Submit lead form" conversion fires here, once per browser session, only
 * after LeadForm confirmed the lead was captured.
 */
const SofaThankYou = () => {
  useEffect(() => {
    try {
      // Fire only right after LeadForm captured a lead. Direct visits, reloads
      // and crawlers have no marker, so they never count as a lead.
      if (!sessionStorage.getItem('hsd_lead_pending')) return;
      sessionStorage.removeItem('hsd_lead_pending');
      sessionStorage.setItem(FIRED_KEY, '1');
    } catch {
      return;
    }
    const w = window as unknown as {
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'lead_submit', lead_channel: 'ads_lp' });
    track.lead();
    w.gtag?.('event', 'conversion', {
      send_to: ADS_CONVERSION_SEND_TO,
      // Unique per lead so a refresh or a duplicate tag cannot double count.
      transaction_id: `lead-${Date.now()}`,
    });
  }, []);

  return (
    <>
      <SEOHead title="Thank you | HomSofaDecor" description="We received your enquiry." canonicalPath="/thank-you-sofa" noIndex />
      <main className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-secondary/15">
          <CheckCircle2 className="h-10 w-10 text-secondary" aria-hidden="true" />
        </div>
        <h1 className="font-heading text-3xl font-bold">Thank you, we have your details</h1>
        <p className="mt-3 text-muted-foreground">
          Our team calls you back within a few hours in business hours ({HOURS_SUMMARY}). For a faster reply, message us on WhatsApp.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a href={WA_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Continue on WhatsApp
          </a>
          <a href={`tel:${PHONE_PRIMARY_TEL}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold">
            <Phone className="h-4 w-4" aria-hidden="true" /> Call {PHONE_PRIMARY}
          </a>
        </div>
      </main>
    </>
  );
};

export default SofaThankYou;
