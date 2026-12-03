import AdLandingPage, { type AdLandingData } from './AdLandingPage';

const data: AdLandingData = {
  path: '/l-shape-sofa-bangalore-lp',
  source: 'Ads LP - Sofa 2 L Shape Corner Recliner',
  metaTitle: 'L Shape, Corner & Recliner Sofa in Bangalore | HomSofaDecor',
  metaDescription:
    'Custom L shape, corner and recliner sofas made in Bengaluru. Choose size, fabric and colour. Showroom in HBR Layout. Free delivery. Get a free quote.',
  eyebrow: 'L shape · Corner · Recliner · Bengaluru',
  h1: 'L Shape Sofa in Bangalore, Made to Your Room Size',
  subhead: 'L shape, corner, sectional and recliner sofas built in our HBR Layout workshop.',
  bullets: [
    'Corner and L shape layouts sized to your living room',
    'Recliner sofas in leather, leatherette and fabric',
    'Free design consultation and free delivery in Bengaluru',
    'See live samples at our HBR Layout showroom',
  ],
  heroImage: '/hero/hero-curved-sectional.jpg',
  heroAlt: 'Curved sectional sofa by HomSofaDecor',
  sofaOptions: ['L shape sofa', 'Corner sofa', 'Sectional sofa', 'Recliner sofa', 'Not sure yet'],
  highlights: [
    { title: 'L shape and corner', text: 'Choose the left or right facing layout and the seat depth that fits your room.' },
    { title: 'Recliner comfort', text: 'Recliner sofas built to order in 2 seater, 3 seater and larger sizes.' },
    { title: 'Fabric and colour', text: 'Leather, leatherette, fabric and velvet. Our designer helps you match your interiors.' },
  ],
  faqs: [
    { q: 'Can you make an L shape sofa to my exact size?', a: 'Yes. Share the room measurements and we build the L shape sofa to fit.' },
    { q: 'Do you make corner and sectional sofas?', a: 'Yes. We make corner sofa sets and sectional layouts in leather, leatherette, fabric and velvet.' },
    { q: 'Do you make recliner sofas?', a: 'Yes. We build recliner sofas to order. Tell us the seater count and material you prefer.' },
    { q: 'How do I get the price?', a: 'Price depends on size, frame and material. Send the form and we share a free quote.' },
  ],
  whatsappMessage: 'Hi, I want a quote for an L shape, corner or recliner sofa. Can you help?',
};

const LShapeSofaLp = () => <AdLandingPage data={data} />;
export default LShapeSofaLp;
