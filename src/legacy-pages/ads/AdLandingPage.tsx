import { useEffect } from 'react';
import { Phone, MessageCircle, MapPin, Clock, Check, Ruler, Palette, Truck, ShieldCheck } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import LeadForm, { type LeadFormField } from '@/components/forms/LeadForm';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import {
  ADS_CONVERSION_CALL_SEND_TO,
  ADS_CONVERSION_DIRECTIONS_SEND_TO,
  ADS_CONVERSION_WHATSAPP_SEND_TO,
  ADDRESS_FULL,
  BUSINESS_NAME,
  GOOGLE_MAPS_URL,
  HOURS_SUMMARY,
  PHONE_PRIMARY,
  PHONE_PRIMARY_TEL,
  PHONE_PRIMARY_WA,
} from '@/config/business';

export interface AdLandingData {
  /** Path of this page, e.g. /l-shape-sofa-bangalore-lp */
  path: string;
  /** Lead source label stored with every enquiry and email subject */
  source: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  subhead: string;
  /** Hero image (public path, jpg or webp) */
  heroImage: string;
  heroAlt: string;
  bullets: string[];
  /** Options for the "Which sofa do you need?" dropdown */
  sofaOptions: string[];
  /** Product tiles, each links nowhere, copy only */
  highlights: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  whatsappMessage: string;
}

const TRUST = [
  { icon: ShieldCheck, label: '10+ years', sub: 'of craftsmanship' },
  { icon: Check, label: '5000+', sub: 'happy customers' },
  { icon: Truck, label: 'Free delivery', sub: 'across Bengaluru' },
  { icon: Ruler, label: 'Made to order', sub: 'your size, your design' },
];

const GALLERY = [
  { n: 4, alt: 'Grey L shape sofa with gold legs' },
  { n: 5, alt: 'Pink corner sofa in a living room' },
  { n: 10, alt: 'Grey corner recliner sofa with ottoman' },
  { n: 11, alt: 'Brown leather corner sofa with headrests' },
  { n: 17, alt: 'Mustard L shape sofa with cushions' },
  { n: 22, alt: 'Dark grey recliner sofa set' },
  { n: 23, alt: 'Green corner sofa with storage ottoman' },
  { n: 3, alt: 'Grey recliner sectional sofa with cup holders' },
];

const STEPS = [
  { icon: MessageCircle, title: 'Share your need', text: 'Send the form or call us with your room size and the style you like.' },
  { icon: Palette, title: 'Pick fabric and design', text: 'Choose leather, leatherette, fabric or velvet. Our designer guides you.' },
  { icon: Truck, title: 'We build and deliver', text: 'Your sofa is built in our Bengaluru workshop and delivered free.' },
];

const AdLandingPage = ({ data }: { data: AdLandingData }) => {
  const fields: LeadFormField[] = [
    { name: 'name', label: 'Your name', type: 'text', required: true, placeholder: 'Full name' },
    { name: 'phone', label: 'Mobile number', type: 'tel', required: true, placeholder: '10-digit mobile number' },
    { name: 'sofa_type', label: 'Which sofa do you need?', type: 'select', required: false, options: data.sofaOptions },
  ];
  const wa = `https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent(data.whatsappMessage)}`;

  // Ad landing pages keep the visitor on one goal, so the page has no site
  // navigation. Push a page-type marker for GTM audiences and reporting.
  useEffect(() => {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'ads_lp_view', lp_path: data.path });
  }, [data.path]);

  const pushCta = (cta: string) => {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: 'ads_lp_cta', cta, lp_path: data.path });
    // Count taps on Call and WhatsApp as secondary Google Ads conversions.
    const sendTo = cta.endsWith('call')
      ? ADS_CONVERSION_CALL_SEND_TO
      : cta.endsWith('whatsapp')
        ? ADS_CONVERSION_WHATSAPP_SEND_TO
        : cta.endsWith('directions')
          ? ADS_CONVERSION_DIRECTIONS_SEND_TO
          : null;
    if (sendTo) (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag?.('event', 'conversion', { send_to: sendTo });
  };

  return (
    <>
      <SEOHead
        title={data.metaTitle}
        description={data.metaDescription}
        canonicalPath={data.path}

      />

      <header className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
          <a href="/" className="font-heading text-lg font-bold tracking-tight" aria-label={`${BUSINESS_NAME} home`}>
            {BUSINESS_NAME}
          </a>
          <a
            href={`tel:${PHONE_PRIMARY_TEL}`}
            data-cta="header_call"
            onClick={() => pushCta('header_call')}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground"
          >
            <Phone className="h-4 w-4" aria-hidden="true" /> Call now
          </a>
        </div>
      </header>

      <main className="bg-background pb-24 md:pb-0">
        <section className="mx-auto max-w-xl px-4 pt-5 md:pt-10">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-secondary">{data.eyebrow}</p>
          <h1 className="font-heading text-2xl font-bold leading-tight md:text-3xl">{data.h1}</h1>

          <div id="quote" className="mt-4 scroll-mt-16">
            <div className="rounded-2xl border border-border bg-card p-1 shadow-lg">
              <div className="px-5 pt-5">
                <h2 className="font-heading text-xl font-bold">Free home measurement and design visit</h2>
                <p className="mt-1 text-sm text-muted-foreground">Share your name and number. We call you back to book a free visit and a quote for your size.</p>
              </div>
              <LeadForm
                source={data.source}
                idPrefix={data.path}
                fields={fields}
                submitLabel="Book my free visit"
                redirectTo="/thank-you-sofa"
                notifyChannel="ads_lp"
                className="border-0 shadow-none"
              />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <a
                href={`tel:${PHONE_PRIMARY_TEL}`}
                data-cta="form_call"
                onClick={() => pushCta('form_call')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> Call now
              </a>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                data-cta="form_whatsapp"
                onClick={() => pushCta('form_whatsapp')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
              </a>
            </div>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="form_directions"
              onClick={() => pushCta('form_directions')}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card py-3 text-sm font-semibold"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" /> Get directions to our showroom
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-xl px-4 py-8">
          <p className="text-base text-muted-foreground">{data.subhead}</p>
          <ul className="mt-4 space-y-2">
            {data.bullets.map(b => (
              <li key={b} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-secondary" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <OptimizedImage
            src={data.heroImage}
            fallback={PLACEHOLDER_IMAGES.hero1}
            alt={data.heroAlt}
            width={800}
            height={600}
            loading="lazy"
            className="mt-5 aspect-[4/3] w-full rounded-2xl object-cover"
          />
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-4 pt-2">
          <h2 className="font-heading text-2xl font-bold">Sofas we have built</h2>
          <p className="mt-1 text-sm text-muted-foreground">Real work from our HBR Layout workshop, made to each home's size.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {GALLERY.map((g, index) => (
              <OptimizedImage
                key={g.n}
                src={PLACEHOLDER_IMAGES.categoryFallbacks[index % PLACEHOLDER_IMAGES.categoryFallbacks.length]}
                fallback={PLACEHOLDER_IMAGES.hero1}
                alt={g.alt}
                width={400}
                height={300}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <a
              href="#quote"
              data-cta="gallery_quote"
              onClick={() => pushCta('gallery_quote')}
              className="inline-flex items-center justify-center rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground"
            >
              Get a price for your size
            </a>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-cta="gallery_reviews"
              onClick={() => pushCta('gallery_reviews')}
              className="inline-flex items-center justify-center rounded-full border border-border bg-card px-6 py-3 text-sm font-semibold"
            >
              Read our Google reviews
            </a>
          </div>
        </section>

        <section className="border-y border-border bg-card">
          <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-4 py-6 md:grid-cols-4">
            {TRUST.map(t => (
              <li key={t.label} className="flex items-center gap-3">
                <t.icon className="h-7 w-7 shrink-0 text-secondary" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold leading-tight">{t.label}</p>
                  <p className="text-xs text-muted-foreground">{t.sub}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10">
          <h2 className="font-heading text-2xl font-bold">What you get</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {data.highlights.map(h => (
              <div key={h.title} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="font-heading text-lg font-semibold">{h.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{h.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-muted/40">
          <div className="mx-auto max-w-5xl px-4 py-10">
            <h2 className="font-heading text-2xl font-bold">How it works</h2>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-2xl bg-card p-5 shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                    <s.icon className="h-5 w-5 text-secondary" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10">
          <h2 className="font-heading text-2xl font-bold">Common questions</h2>
          <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {data.faqs.map(f => (
              <details key={f.q} className="group p-4">
                <summary className="cursor-pointer list-none text-sm font-semibold marker:hidden">{f.q}</summary>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="bg-primary text-primary-foreground">
          <div className="mx-auto grid max-w-5xl gap-4 px-4 py-8 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-xl font-bold">Visit our HBR Layout showroom</h2>
              <p className="mt-3 flex items-start gap-2 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="underline">{ADDRESS_FULL}</a>
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {HOURS_SUMMARY}
              </p>
            </div>
            <div className="flex flex-col gap-3 md:items-end md:justify-center">
              <a
                href={`tel:${PHONE_PRIMARY_TEL}`}
                data-cta="footer_call"
                onClick={() => pushCta('footer_call')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> Call now {PHONE_PRIMARY}
              </a>
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                data-cta="footer_whatsapp"
                onClick={() => pushCta('footer_whatsapp')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp us
              </a>
            </div>
          </div>
        </section>

        <footer className="px-4 py-5 text-center text-xs text-muted-foreground">
          <p>{BUSINESS_NAME}, {ADDRESS_FULL}</p>
          <p className="mt-1">
            <a href="/privacy-policy" className="underline">Privacy policy</a> · <a href="/terms" className="underline">Terms</a>
          </p>
        </footer>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 gap-2 border-t border-border bg-card p-2 shadow-[0_-4px_12px_rgba(0,0,0,0.08)] md:hidden">
        <a
          href={`tel:${PHONE_PRIMARY_TEL}`}
          data-cta="sticky_call"
          onClick={() => pushCta('sticky_call')}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground"
        >
          <Phone className="h-4 w-4" aria-hidden="true" /> Call
        </a>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          data-cta="sticky_whatsapp"
          onClick={() => pushCta('sticky_whatsapp')}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-green-600 py-3 text-sm font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
        </a>
        <a
          href="#quote"
          data-cta="sticky_quote"
          onClick={() => pushCta('sticky_quote')}
          className="inline-flex items-center justify-center rounded-full bg-secondary py-3 text-sm font-semibold text-secondary-foreground"
        >
          Free quote
        </a>
      </div>
    </>
  );
};

export default AdLandingPage;
