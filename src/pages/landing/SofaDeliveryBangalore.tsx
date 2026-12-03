import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';

const data: LandingPageData = {
  path: '/sofa-delivery-bangalore-areas',
  metaTitle: 'Sofa Delivery Across Bengaluru - Free Install | Homsofadecor',
  metaDescription: 'Free sofa delivery & install across Bengaluru: Nagawara, Kalyan Nagar, Hebbal, Indiranagar, MG Road, Marathahalli, Jayanagar & 50+ areas.',
  keywords: 'sofa delivery bengaluru, sofa delivery bangalore, sofa installation bangalore, sofa shop nagawara, sofa manyata tech park, sofa kalyan nagar, sofa hebbal, sofa indiranagar, sofa marathahalli, sofa jayanagar, sofa rajajinagar',
  breadcrumbs: [{ name: 'Sofa Delivery Across Bengaluru' }],
  eyebrow: 'Delivery · Bengaluru',
  h1: 'How Does Sofa Delivery Work Across Bengaluru?',
  definition:
    'Homsofadecor delivers and installs sofas free across Bengaluru city limits - 50+ areas covered. Standard orders ship 18-25 working days from confirmation; you get a 2-hour delivery window and in-room assembly by our own team.',
  sections: [
    {
      heading: 'Which Bengaluru areas does Homsofadecor deliver to?',
      body: (
        <p>We deliver free to every PIN code within BBMP limits. The table below covers our most-served localities; if your area is not listed, share your PIN on WhatsApp and we will confirm in minutes.</p>
      ),
    },
    {
      heading: 'What is the delivery and installation process?',
      body: (
        <ol>
          <li><strong>Photo approval</strong> - we share a finished-sofa photo for your sign-off.</li>
          <li><strong>Delivery booking</strong> - you pick a 2-hour slot, weekday or weekend.</li>
          <li><strong>On the day</strong> - our team calls 30 minutes before arrival.</li>
          <li><strong>Carry-in</strong> - lift to your floor (up to 8 floors with lift, 3 floors walk-up free).</li>
          <li><strong>Assembly</strong> - in-room assembly using our own tools.</li>
          <li><strong>Inspection &amp; handover</strong> - you check the sofa; we walk through care instructions.</li>
          <li><strong>Balance payment</strong> - settle the remaining 30% by UPI, card, or cash.</li>
        </ol>
      ),
    },
    {
      heading: 'How long is the typical delivery timeline?',
      body: <p>From order confirmation: 15-21 working days for standard fabric/leatherette sofas, 20-28 days for leather and recliners, and 25-35 days for custom carved wooden pieces. We share weekly progress photos for orders above ₹40,000.</p>,
    },
    {
      heading: 'What if my apartment has narrow stairs or no lift?',
      body: <p>We pre-check door and lift dimensions during your order. For tight spaces we build modular sofas that disassemble into 2-4 pieces and reassemble in-room. For ground-floor inaccessibility (high gates, narrow stairwell), we use a hoist - this is free on prior intimation.</p>,
    },
    {
      heading: 'Do you deliver outside Bengaluru?',
      body: <p>Yes - across Karnataka and pan-India through our trusted transport partners. Outstation transport is quoted separately, typically ₹500-₹3,000 within Karnataka and ₹3,000-₹8,000 outside. Insurance is included; transit time is 2-7 days.</p>,
    },
    {
      heading: 'What if there is a defect on delivery?',
      body: <p>Inspect carefully during the handover. Any cosmetic or workmanship issue - mark it on the delivery sheet and we fix it at our cost within 7 days. Major defects are replaced free. Your 1-year frame warranty starts from delivery date.</p>,
    },
  ],
  tableInsertAfter: 0,
  table: {
    caption: 'Bengaluru delivery coverage and timing',
    headers: ['Zone', 'Areas', 'Delivery time from dispatch', 'Charge'],
    rows: [
      ['North (HBR Hub)', 'HBR Layout, Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Thanisandra, Hebbal, Horamavu, RT Nagar, Jakkur, Yelahanka, Lingarajapuram', 'Same / next day', 'Free'],
      ['Central', 'Frazer Town, Cox Town, Benson Town, Ashok Nagar, MG Road, Brigade Road, UB City', '1-2 days', 'Free'],
      ['East', 'Indiranagar, HAL Old Airport Road, KR Puram, Marathahalli, Whitefield, CV Raman Nagar, Brookefield, ITPL', '1-2 days', 'Free'],
      ['South & South-East', 'Jayanagar, Madiwala, Bommasandra, Koramangala, HSR Layout, JP Nagar, BTM Layout, Bellandur, Sarjapur, Electronic City', '1-2 days', 'Free'],
      ['West', 'Rajajinagar, Vijayanagar, Malleswaram, Basavanagudi', '1-2 days', 'Free'],
      ['Outside Bengaluru', 'Mysuru, Mangaluru, Tumakuru, Hosur', '3-7 days', '₹500 - ₹3,000'],
    ],
  },
  faqs: [
    { q: 'Is sofa delivery really free across Bengaluru?', a: 'Yes - delivery and installation are free across all BBMP areas with no minimum order. Outside Bengaluru, transport is quoted separately.' },
    { q: 'Will you install the sofa in my room?', a: 'Yes - our own delivery team carries the sofa upstairs, assembles in-room, places it in your preferred spot, and removes all packaging waste. No third-party assembly fee.' },
    { q: 'Can I schedule a weekend delivery?', a: 'Yes - we deliver Monday-Sunday in 2-hour slots. Saturday and Sunday slots fill faster; please confirm 3-5 days in advance.' },
    { q: 'What if I need to postpone delivery?', a: 'Notify us at least 48 hours in advance and we will hold your sofa at no charge for up to 30 days post-completion. Beyond 30 days, a nominal warehousing fee may apply.' },
    { q: 'Do you handle move-in coordination with building security?', a: 'Yes - share society move-in rules and our team will email/WhatsApp them in advance, provide IDs, gate-pass details, and follow your building\'s timing window.' },
    { q: 'Can I track my sofa during manufacturing?', a: 'Yes - you receive progress updates by WhatsApp at key milestones: frame complete, foam fill done, upholstery done, finishing done, ready for dispatch.' },
  ],
  schemaType: 'service',
  whatsappMessage: "Hi, can you confirm sofa delivery time and charges to my area in Bengaluru?",
  relatedLinks: [
    { label: 'Visit HBR Layout showroom', href: '/sofa-shop-hbr-layout' },
    { label: 'Book showroom visit', href: '/book-showroom-visit' },
    { label: 'Request a quote', href: '/request-quote' },
    { label: 'Track your order', href: '/track-order' },
    { label: 'Shipping policy', href: '/shipping-policy' },
  ],
};

const SofaDeliveryBangalore = () => <LandingPageLayout data={data} />;
export default SofaDeliveryBangalore;