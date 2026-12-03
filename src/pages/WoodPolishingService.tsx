import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';
import { PHONE_PRIMARY } from '@/config/business';

// Canonical wood polishing service page. /wood-polishing and
// /wooden-polishing both point their canonical <link> at this URL and
// client-side redirect here.
const data: LandingPageData = {
  path: '/services/wood-polishing',
  metaTitle: 'Wood Polishing Service in Bengaluru | Homsofadecor',
  metaDescription:
    'Wood polishing in HBR Layout, Bengaluru. Melamine, PU, French & lacquer finishes for sofas, dining tables, wardrobes & doors. From ₹120/sq ft.',
  keywords:
    'wood polishing bengaluru, wood polish service hbr layout, furniture polishing, melamine polish, pu polish, french polish, wooden sofa polish, door polishing bangalore, antique furniture restoration',
  breadcrumbs: [{ name: 'Services' }, { name: 'Wood Polishing' }],
  eyebrow: 'Service · HBR Layout',
  h1: 'Wood Polishing Service in HBR Layout, Bengaluru',
  definition:
    'Homsofadecor is a Bengaluru-based furniture maker offering professional wood polishing as a companion service to our sofa workshop. We polish wooden sofas, dining tables, wardrobes, doors, staircases and antique pieces at your home or in our HBR Layout workshop - melamine, PU, French and lacquer finishes, starting at ₹120 per sq ft.',
  sections: [
    {
      heading: 'Why Homsofadecor for wood polishing?',
      body: (
        <>
          <p>Wood polishing is not a separate side-business for us - it is the same craftsmen and the same finishing bay that hand-polish every Homsofadecor sofa frame. When you send us a dining table or wardrobe, the person putting stain on it has already polished several thousand sofa frames.</p>
          <ul>
            <li>10+ years polishing sofa frames, doors and antique furniture in Bengaluru</li>
            <li>Same workshop that builds our custom sofas - you can visit and inspect</li>
            <li>Low-VOC water-based options for on-site jobs at your home</li>
            <li>Colour matching to existing furniture with sampled offcuts before we start</li>
            <li>12-month warranty on indoor polish work, 6-month on outdoor / wet areas</li>
          </ul>
        </>
      ),
    },
    {
      heading: 'What wood polish finishes do we offer?',
      body: (
        <ul>
          <li><strong>Melamine polish</strong> - durable, matte or glossy indoor finish for wardrobes and sofa frames.</li>
          <li><strong>PU (Polyurethane) polish</strong> - scratch- and water-resistant premium finish for dining tables and main doors.</li>
          <li><strong>French polish</strong> - hand-rubbed shellac finish for antique and heritage pieces.</li>
          <li><strong>Lacquer polish</strong> - mirror-glossy quick-dry finish for modern wardrobes and TV units.</li>
          <li><strong>Duco / spray paint</strong> - solid colour coating for modern furniture and kids' rooms.</li>
        </ul>
      ),
    },
    {
      heading: 'Which items do we polish?',
      body: (
        <ul>
          <li>Wooden sofas and sofa frames - including our own Homsofadecor pieces under warranty</li>
          <li>Dining tables, chairs, coffee tables and side tables</li>
          <li>Wardrobes, TV units, bookshelves and cupboards</li>
          <li>Main doors, internal doors and window frames</li>
          <li>Staircases, railings and handrails</li>
          <li>Antique furniture, heirloom pieces and restoration jobs</li>
          <li>Office desks, conference tables and reception counters</li>
        </ul>
      ),
    },
    {
      heading: 'How does the polishing process work?',
      body: (
        <ol>
          <li><strong>Photos on WhatsApp</strong> - share pictures and rough dimensions to {PHONE_PRIMARY} for an indicative quote.</li>
          <li><strong>Free inspection</strong> for jobs above ₹5,000 - we visit within 24-48 hours across Bengaluru.</li>
          <li><strong>Colour sampling</strong> - 2-3 stain samples on wood offcuts; you approve one before we start.</li>
          <li><strong>Surface prep</strong> - sanding, filling of dents, removing old polish, cleaning knots and grain.</li>
          <li><strong>Base + finish coats</strong> - sealer, stain, then 2-4 coats of your chosen polish.</li>
          <li><strong>Buffing & handover</strong> - final buff, curing time explained, written care instructions.</li>
        </ol>
      ),
    },
    {
      heading: 'On-site or workshop polishing - which is right for you?',
      body: (
        <>
          <p>Fixed items - doors, wardrobes, staircases, built-in TV units - are polished on-site at your home using low-odour water-based materials. Loose furniture (dining sets, chairs, coffee tables, sofas) is picked up free of charge within Bengaluru and polished dust-free in our HBR Layout workshop, then delivered back in 5-10 working days.</p>
          <p>Solvent-based finishes (French polish, high-gloss PU) always work better in the workshop because the space is dust-controlled and ventilated.</p>
        </>
      ),
    },
    {
      heading: 'Which Bengaluru areas do we cover?',
      body: (
        <p>HBR Layout, Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Thanisandra, Hebbal, Horamavu, RT Nagar, Jakkur, Yelahanka, Lingarajapuram, Frazer Town, Cox Town, Benson Town, Indiranagar, HAL Old Airport Road, KR Puram, Ashok Nagar, MG Road, Brigade Road, UB City, Marathahalli, Whitefield, Rajajinagar, Vijayanagar, Jayanagar, Madiwala, Bommasandra, HSR Layout, Koramangala, Sarjapur and Electronic City. For jobs outside these areas, ask on WhatsApp - travel is quoted at cost.</p>
      ),
    },
  ],
  tableInsertAfter: 2,
  table: {
    caption: 'Indicative wood polishing rates in Bengaluru',
    headers: ['Finish', 'Best for', 'Rate (per sq ft)', 'Turnaround'],
    rows: [
      ['Melamine polish', 'Wardrobes, sofa frames', '₹120 - ₹180', '3-5 days'],
      ['PU polish', 'Dining tables, main doors', '₹180 - ₹280', '5-7 days'],
      ['French polish', 'Antiques, heritage furniture', '₹250 - ₹400', '7-10 days'],
      ['Lacquer polish', 'Modern wardrobes, TV units', '₹150 - ₹220', '4-6 days'],
      ['Duco / spray paint', 'Kids furniture, modern pieces', '₹200 - ₹320', '5-7 days'],
    ],
  },
  faqs: [
    { q: 'How much does wood polishing cost in Bengaluru?', a: 'Wood polishing in Bengaluru at Homsofadecor starts at ₹120 per sq ft for melamine, ₹180 for PU, and up to ₹400 per sq ft for hand-rubbed French polish on antiques. Final pricing depends on surface area, current condition and finish; every job starts with a free WhatsApp estimate and an on-site inspection for orders above ₹5,000.' },
    { q: 'How long does wood polishing take?', a: 'Small pieces (a single chair or small table) take 2-3 days. Sofas and dining sets take 5-7 days. Full-house polishing that covers doors, wardrobes and staircase takes 10-20 days depending on volume. A firm timeline is shared after on-site inspection at your Bengaluru home.' },
    { q: 'Will there be a strong smell at home during on-site polishing?', a: 'For on-site jobs we default to low-VOC water-based polishes wherever possible; smell is mild and clears within a few hours. Solvent-based finishes have a stronger smell for 24-48 hours, so we ventilate the room and, for full-solvent jobs, we recommend workshop polishing to keep your home comfortable.' },
    { q: 'Can you match my existing furniture colour?', a: 'Yes - bring a photo (or, ideally, the item itself) to the HBR Layout workshop. We prepare 2-3 stain samples on wood offcuts and let you approve one before starting the main job. Colour matching is included in the quote at no extra charge.' },
    { q: 'Do you polish plywood, MDF and engineered wood?', a: 'Yes - teak, sheesham, mango wood, plywood, MDF and engineered wood are all polished by our team. Veneers need careful sanding, so we test on a hidden edge first. Damaged veneer or laminate replacement is quoted separately if needed.' },
    { q: 'Do you offer a warranty on wood polishing?', a: '12 months against peeling, bubbling or colour fade under normal indoor use. Outdoor and wet-area furniture (bathrooms, exposed balconies) carries a 6-month warranty. If a covered defect appears, we visit your home in Bengaluru and re-polish the affected area free of charge.' },
  ],
  schemaType: 'service',
  whatsappMessage: "Hi, I'd like a quote for wood polishing.",
  relatedLinks: [
    { label: 'Custom sofa manufacturing', href: '/services/custom-sofa-manufacturing' },
    { label: 'Sofa upholstery', href: '/services/sofa-upholstery' },
    { label: 'Interior work', href: '/services/interior-work' },
    { label: 'Request a quote', href: '/request-quote' },
  ],
};

const WoodPolishingService = () => <LandingPageLayout data={data} />;
export default WoodPolishingService;