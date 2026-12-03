import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';

const data: LandingPageData = {
  path: '/wooden-sofa-bengaluru',
  metaTitle: 'Wooden Sofa Bengaluru - Teak, Sheesham | Homsofadecor',
  metaDescription: 'Solid wood sofas in Bengaluru from ₹22,000. Teak, sheesham, and rosewood frames with custom cushions. Made-to-order in HBR Layout. Free design consult.',
  keywords: 'wooden sofa bengaluru, teak wood sofa, sheesham sofa, solid wood sofa bangalore',
  breadcrumbs: [{ name: 'Wooden Sofa in Bengaluru' }],
  eyebrow: 'Wooden Sofas · Bengaluru',
  h1: 'What Is the Best Wooden Sofa to Buy in Bengaluru?',
  definition:
    'A wooden sofa has an exposed solid-wood frame with separate seat and back cushions. Homsofadecor crafts custom wooden sofas in Bengaluru from ₹22,000 using kiln-dried teak, sheesham, and rosewood with your choice of fabric and cushion firmness.',
  sections: [
    {
      heading: 'Which wood is best for a sofa in Bengaluru?',
      body: (
        <ul>
          <li><strong>Teak (sagwan)</strong> - termite-resistant, dense, lasts 30+ years. Best value for Bengaluru's humidity.</li>
          <li><strong>Sheesham (Indian rosewood)</strong> - rich grain, slightly softer than teak. Beautiful character.</li>
          <li><strong>Mango wood</strong> - lightweight, budget-friendly, great for rental homes.</li>
          <li><strong>Rubberwood</strong> - sustainable, takes finish well, mid-tier budget.</li>
        </ul>
      ),
    },
    {
      heading: 'What styles of wooden sofa do you make?',
      body: (
        <ul>
          <li><strong>Traditional carved</strong> - hand-carved arms and legs in classic Indian motifs.</li>
          <li><strong>Mid-century</strong> - clean tapered legs, exposed frame, retro silhouette.</li>
          <li><strong>Contemporary minimal</strong> - flat arms, square legs, low profile.</li>
          <li><strong>Diwan / takht</strong> - low-height single-piece wooden seater with cushion.</li>
        </ul>
      ),
    },
    {
      heading: 'How much does a wooden sofa cost in Bengaluru?',
      body: <p>Prices vary by wood species, size, and carving complexity. Below is a quick reference for our most-ordered configurations - all made-to-order with free Bengaluru delivery.</p>,
    },
    {
      heading: 'How do you care for a wooden sofa in Bengaluru\'s climate?',
      body: (
        <ul>
          <li>Wipe with a dry cotton cloth weekly; avoid wet cloths on bare wood.</li>
          <li>Polish with teak oil or beeswax every 4-6 months.</li>
          <li>Keep 12 inches away from direct sunlight to prevent fading.</li>
          <li>Rotate cushions monthly for even wear.</li>
        </ul>
      ),
    },
    {
      heading: 'Wooden sofa vs upholstered sofa - which is better?',
      body: <p>Wooden sofas last decades, are easy to refinish, and showcase craftsmanship. Upholstered sofas are softer to sit on but show wear faster. Many Bengaluru homes mix both - a wooden 3-seater for the formal room and a fabric L-shape for the family room.</p>,
    },
    {
      heading: 'What is included with every wooden sofa order?',
      body: (
        <ul>
          <li>Kiln-dried solid wood frame, no plywood substitutes</li>
          <li>Mortise-and-tenon joinery, screws hidden</li>
          <li>32-density foam cushions with washable covers</li>
          <li>Polish finish in your choice (natural, walnut, mahogany, ebony)</li>
          <li>1-year structural warranty, free Bengaluru delivery</li>
        </ul>
      ),
    },
  ],
  tableInsertAfter: 2,
  table: {
    caption: 'Wooden sofa price guide (Bengaluru, 2026)',
    headers: ['Style', 'Mango / Rubberwood', 'Sheesham', 'Teak'],
    rows: [
      ['2-seater', '₹18,000 - ₹24,000', '₹22,000 - ₹28,000', '₹28,000 - ₹38,000'],
      ['3-seater', '₹22,000 - ₹30,000', '₹28,000 - ₹38,000', '₹38,000 - ₹52,000'],
      ['3+2 set', '₹38,000 - ₹52,000', '₹50,000 - ₹65,000', '₹65,000 - ₹90,000'],
      ['Diwan / takht', '₹15,000 - ₹22,000', '₹20,000 - ₹28,000', '₹28,000 - ₹40,000'],
      ['Carved traditional', '+15% premium', '+15% premium', '+20% premium'],
    ],
  },
  faqs: [
    { q: 'Is teak wood sofa worth the price?', a: 'Yes - teak resists termites and humidity, the two main sofa killers in Bengaluru. A teak sofa typically outlasts three upholstered sofas, making it cheaper per year of use even though the upfront price is higher.' },
    { q: 'Can I replace cushions on a wooden sofa?', a: 'Absolutely. All Homsofadecor wooden sofa cushions are removable and refillable. We re-foam and re-cover Bengaluru clients\' wooden sofas every 4-6 years on average.' },
    { q: 'Do you make wooden sofa sets for small living rooms?', a: 'Yes - we have made compact 5-foot 3-seaters and 4-foot 2-seaters for HBR Layout and Whitefield apartments. Share your wall length and we will scale the design.' },
    { q: 'How long does a wooden sofa take to manufacture?', a: 'Standard wooden sofas take 18-25 working days. Hand-carved designs take 30-40 days. Polishing alone needs 5-7 days of curing in our HBR Layout workshop.' },
    { q: 'What is the difference between solid wood and plywood sofas?', a: 'Solid wood is the entire tree - heavy, durable, refinishable. Plywood is layered veneer glued together - lighter, cheaper, but loses strength when joints loosen. We only build with solid wood frames.' },
    { q: 'Do you deliver wooden sofas outside Bengaluru?', a: 'Yes - we ship across Karnataka and pan-India through trusted transport partners. Outstation transport is quoted separately and typically adds ₹3,000-₹8,000 depending on distance.' },
  ],
  schemaType: 'collection',
  whatsappMessage: "Hi, I'd like a custom wooden sofa from Homsofadecor. Can you share designs and pricing?",
  relatedLinks: [
    { label: 'Sofa sets in Bengaluru', href: '/sofa-sets-bengaluru' },
    { label: 'Custom sofa manufacturers Bengaluru', href: '/custom-sofa-manufacturers-bengaluru' },
    { label: 'Sofa set price guide', href: '/sofa-set-price-bengaluru' },
    { label: 'Visit our HBR Layout showroom', href: '/sofa-shop-hbr-layout' },
  ],
};

const WoodenSofaBengaluru = () => <LandingPageLayout data={data} />;
export default WoodenSofaBengaluru;