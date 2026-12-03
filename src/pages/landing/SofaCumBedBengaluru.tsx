import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';

const data: LandingPageData = {
  path: '/sofa-cum-bed-bengaluru',
  metaTitle: 'Sofa Cum Bed Bengaluru - Pull-out, Futon | Homsofadecor',
  metaDescription: 'Sofa cum beds in Bengaluru from ₹22,000. Pull-out, click-clack, and futon mechanisms with thick-mattress comfort. Custom sizes built in HBR Layout.',
  keywords: 'sofa cum bed bengaluru, sofa bed bangalore, pull out sofa bed, click clack sofa',
  breadcrumbs: [{ name: 'Sofa Cum Bed in Bengaluru' }],
  eyebrow: 'Sofa Cum Beds · Bengaluru',
  h1: 'What Is the Best Sofa Cum Bed for Indian Homes?',
  definition:
    'A sofa cum bed is a dual-purpose seater that converts into a bed for overnight sleeping. Homsofadecor builds pull-out, click-clack, and futon-style sofa cum beds in Bengaluru from ₹22,000 with mattress thicknesses up to 6 inches.',
  sections: [
    {
      heading: 'Which sofa cum bed mechanism should you choose?',
      body: (
        <ul>
          <li><strong>Click-clack</strong> - the backrest folds flat by pressing it. Quickest conversion, no extra floor space needed. Best for daily use.</li>
          <li><strong>Pull-out (jackknife)</strong> - the seat pulls forward and unfolds into a bed. Roomier sleep surface, needs 2 feet of clearance.</li>
          <li><strong>Futon</strong> - a thick mattress on a folding wooden or metal frame. Minimalist, very affordable.</li>
          <li><strong>Storage sofa-bed</strong> - lift-up seat reveals storage for bedding. Ideal for guest rooms.</li>
        </ul>
      ),
    },
    {
      heading: 'What mattress thickness is right for a sofa cum bed?',
      body: (
        <ul>
          <li><strong>3-4 inch</strong> - occasional guest use; folds easiest.</li>
          <li><strong>5 inch (most popular)</strong> - balance of seat comfort and sleep comfort.</li>
          <li><strong>6 inch HR foam</strong> - daily-sleep grade; firm seat, supportive bed.</li>
          <li><strong>6 inch bonded foam + memory layer</strong> - premium, for back-pain sufferers.</li>
        </ul>
      ),
    },
    {
      heading: 'What sofa cum bed sizes are available?',
      body: <p>Bengaluru apartments rarely fit a queen size in the living room. Below is a sizing guide aligned with Indian mattress standards.</p>,
    },
    {
      heading: 'Is a sofa cum bed comfortable for daily sleeping?',
      body: <p>For occasional guests, any 4-6 inch mattress is fine. For daily sleeping (a teenager, a live-in helper, or a studio apartment), insist on 6 inch HR foam plus a sturdy mechanism - we recommend our click-clack with reinforced steel frame, around ₹32,000 - and rotate the mattress monthly.</p>,
    },
    {
      heading: 'How much storage do you get with a sofa cum bed?',
      body: <p>Our storage sofa cum beds offer 4-6 cubic feet of under-seat space - enough for a full duvet, two pillows, and folded bed linen. The hydraulic lift mechanism holds the seat open one-handed, with a child-safe slow-close.</p>,
    },
    {
      heading: 'What is included with every sofa cum bed?',
      body: (
        <ul>
          <li>Kiln-dried hardwood frame</li>
          <li>5-inch HR foam mattress (upgrade options available)</li>
          <li>Washable, zippered cover in your fabric choice</li>
          <li>Steel-reinforced conversion mechanism</li>
          <li>1-year mechanism warranty, free Bengaluru delivery</li>
        </ul>
      ),
    },
  ],
  tableInsertAfter: 2,
  table: {
    caption: 'Sofa cum bed size guide',
    headers: ['Configuration', 'Seat size (sofa)', 'Bed size (open)', 'Price from'],
    rows: [
      ['Single (futon)', '5 ft x 2.5 ft', '6 ft x 3 ft', '₹22,000'],
      ['Single (click-clack)', '6 ft x 2.5 ft', '6 ft x 3.5 ft', '₹26,000'],
      ['Double (pull-out)', '6 ft x 3 ft', '6 ft x 4.5 ft', '₹32,000'],
      ['Queen storage', '6.5 ft x 3 ft', '6.5 ft x 5 ft', '₹42,000'],
    ],
  },
  faqs: [
    { q: 'Can a sofa cum bed replace a regular bed?', a: 'For daily use, a 6-inch HR foam sofa cum bed with a steel-reinforced mechanism comes close - around 80% the comfort of a regular mattress. For overnight comfort it is excellent; for years of nightly sleeping, a dedicated bed is still better.' },
    { q: 'How often does the sofa-bed mechanism fail?', a: 'A quality steel mechanism rated for 30,000+ cycles handles 5 years of daily use. Cheap aluminium mechanisms fail in 12-18 months. We only use rated steel mechanisms, covered by our 1-year warranty.' },
    { q: 'Will the sofa cum bed fit through a narrow door?', a: 'Yes - most of our designs are modular and ship in two pieces, assembled in-room by our delivery team. We confirm door width during the consultation to plan ahead.' },
    { q: 'Can you build a sofa cum bed in my fabric?', a: 'Yes - choose from 300+ fabric swatches at our HBR Layout showroom, or bring your own fabric (minimum 6 metres for a standard size). COM ("customer own material") orders take an extra 5 days.' },
    { q: 'What is the difference between a click-clack and pull-out sofa bed?', a: 'A click-clack folds the backrest down to make a flat bed in place - quick and easy, but the bed surface is the seat plus backrest, so seams may be felt. A pull-out unfolds a separate sleeping mattress forward - more comfortable for sleeping but needs floor clearance.' },
    { q: 'Do you deliver sofa cum beds with mattress included?', a: 'Yes - the mattress is built into the design and shipped pre-fitted. There is no separate mattress to buy unless you want to upgrade to an orthopaedic memory-foam layer.' },
  ],
  schemaType: 'collection',
  whatsappMessage: "Hi, I'm interested in a sofa cum bed from Homsofadecor. Can you share mechanism options and pricing?",
  relatedLinks: [
    { label: 'Sofa sets in Bengaluru', href: '/sofa-sets-bengaluru' },
    { label: 'L-shape sofas', href: '/l-shape-sofa-bengaluru' },
    { label: 'Sofa set price guide', href: '/sofa-set-price-bengaluru' },
    { label: 'Custom sofa manufacturers', href: '/custom-sofa-manufacturers-bengaluru' },
  ],
};

const SofaCumBedBengaluru = () => <LandingPageLayout data={data} />;
export default SofaCumBedBengaluru;