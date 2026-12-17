import AdLandingPage, { type AdLandingData } from './AdLandingPage';

const data: AdLandingData = {
  path: '/sofa-sets-bangalore-lp',
  source: 'Ads LP - Sofa 3 Sofa Sets',
  metaTitle: 'Sofa Sets in Bangalore | Wooden, Leather, Sofa Cum Bed',
  metaDescription:
    'Buy sofa sets in Bengaluru. Wooden, leather and sofa cum bed designs made to order. Showroom in HBR Layout. Free delivery. Get a free quote.',
  eyebrow: 'Sofa sets · HBR Layout, Bengaluru',
  h1: 'Sofa Sets in Bangalore, Made to Order',
  subhead: 'Wooden, leather and sofa cum bed designs from our own workshop. Free delivery in Bengaluru.',
  bullets: [
    'Sofa sets for every living room size',
    'Wooden, leather, leatherette, fabric and velvet options',
    'Free design consultation and free delivery in Bengaluru',
    'Showroom in HBR Layout',
  ],
  heroImage: '/hero/hero-terracotta.jpg',
  heroAlt: 'Sofa set by HomSofaDecor in a Bengaluru home',
  sofaOptions: ['Sofa set', 'Wooden sofa', 'Leather sofa', 'Sofa cum bed', 'Not sure yet'],
  highlights: [
    { title: 'Sofa sets', text: 'Multi-seater and 6 seater sets, built to the size of your living room.' },
    { title: 'Wooden and leather', text: 'Handcrafted wooden sofas and leather or leatherette sets with your choice of finish.' },
    { title: 'Sofa cum bed', text: 'A seat by day and a bed at night, made to order for your room.' },
  ],
  faqs: [
    { q: 'Can I buy a ready sofa set?', a: 'We build sofas to order so the size and fabric match your home. Send the form to get a quote.' },
    { q: 'Do you make wooden sofa sets?', a: 'Yes. We make wooden sofas and sets in designs and finishes you choose.' },
    { q: 'Do you make sofa cum beds?', a: 'Yes. We build sofa cum beds to order in your choice of size and fabric.' },
    { q: 'Is delivery free?', a: 'Yes. Delivery is free across Bengaluru.' },
  ],
  whatsappMessage: 'Hi, I want a quote for a sofa set. Can you help?',
};

const SofaSetsLp = () => <AdLandingPage data={data} />;
export default SofaSetsLp;
