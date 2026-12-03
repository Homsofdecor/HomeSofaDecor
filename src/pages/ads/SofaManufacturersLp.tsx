import AdLandingPage, { type AdLandingData } from './AdLandingPage';

const data: AdLandingData = {
  path: '/sofa-manufacturers-hbr-layout-lp',
  source: 'Ads LP - Sofa 1 Manufacturers',
  metaTitle: 'Custom Sofa Manufacturers in Bangalore | HomSofaDecor HBR Layout',
  metaDescription:
    'Custom sofa manufacturer in HBR Layout, Bengaluru. Made to your size in leather, fabric or velvet. Free delivery in Bengaluru. Get a free quote.',
  eyebrow: 'Sofa manufacturers · HBR Layout, Bengaluru',
  h1: 'Custom Sofa Manufacturers in Bangalore',
  subhead: 'We design and build your sofa in our own Bengaluru workshop. You choose the size, frame and fabric.',
  bullets: [
    'Built to your room size and seating need',
    'Leather, leatherette, fabric and velvet options',
    'Free design consultation and free delivery in Bengaluru',
    'Showroom and workshop in HBR Layout',
  ],
  heroImage: '/hero/hero-living-room.jpg',
  heroAlt: 'Custom sofa set in a Bengaluru living room by HomSofaDecor',
  sofaOptions: ['Custom sofa', 'L shape sofa', 'Corner sofa', 'Recliner sofa', 'Wooden sofa', 'Sofa set', 'Sofa cum bed', 'Not sure yet'],
  highlights: [
    { title: 'Made to order', text: 'Tell us your measurements. We build the sofa to fit your room, not the other way round.' },
    { title: 'Your choice of material', text: 'Pick leather, leatherette, fabric or velvet and the colour that suits your home.' },
    { title: 'Local workshop', text: 'Our craftsmen work in HBR Layout. Visit the showroom and see the work before you order.' },
  ],
  faqs: [
    { q: 'Do you manufacture sofas yourselves?', a: 'Yes. HomSofaDecor is a custom sofa manufacturer with a showroom and workshop in HBR Layout, Bengaluru.' },
    { q: 'Can I get a sofa made to my own size?', a: 'Yes. Share your room measurements and the seating you need. We design the sofa to fit.' },
    { q: 'How much does a custom sofa cost?', a: 'The price depends on size, seater count, frame and material. Send the form and we share a free quote.' },
    { q: 'Do you deliver in Bengaluru?', a: 'Yes. Delivery is free across Bengaluru.' },
  ],
  whatsappMessage: 'Hi, I want a quote for a custom sofa. Can you help?',
};

const SofaManufacturersLp = () => <AdLandingPage data={data} />;
export default SofaManufacturersLp;
