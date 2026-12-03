import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';
import {
  ADDRESS_FULL,
  BUSINESS_NAME,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_MAPS_URL,
  HOURS,
  HOURS_SUMMARY,
  PHONE_PRIMARY,
} from '@/config/business';

const data: LandingPageData = {
  path: '/sofa-shop-hbr-layout',
  showStoreSchema: true,
  metaTitle: 'Sofa Shop in HBR Layout - Homsofadecor Showroom Bengaluru',
  metaDescription: `Visit the Homsofadecor sofa showroom in HBR Layout, Bengaluru. See live sofa models and fabric swatches. Open Mon-Sat ${HOURS.monSat.label}, Sun ${HOURS.sunday.label}.`,
  keywords: 'sofa shop hbr layout, sofa shop nagawara, sofa shop kalyan nagar, sofa shop kammanahalli, sofa shop hennur, sofa shop hebbal, sofa showroom manyata tech park, furniture store bangalore',
  breadcrumbs: [{ name: 'Sofa Shop HBR Layout' }],
  eyebrow: 'Showroom · HBR Layout',
  h1: 'Where Is the Best Sofa Shop in HBR Layout, Bengaluru?',
  definition:
    `Homsofadecor's sofa shop and workshop is located at ${ADDRESS_FULL}. We display 30+ live sofa models, 300+ fabric swatches, and you can meet the craftsmen who will build your sofa.`,
  sections: [
    {
      heading: 'How do I reach the Homsofadecor showroom?',
      body: (
        <>
          <p><strong>Address:</strong> <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer">{ADDRESS_FULL}</a></p>
          <p><strong>Landmarks:</strong> Near HBR Layout Police Station, 5 minutes from Hennur Cross. Auto and Uber recognise the address.</p>
          <p><strong>Hours:</strong> {HOURS_SUMMARY}. Walk-ins welcome.</p>
          <p><strong>Parking:</strong> Free 2-wheeler parking in front; on-street 4-wheeler parking on the 3rd Block service road.</p>
          <div className="not-prose my-6 rounded-xl overflow-hidden border border-border">
            <iframe
              title={`${BUSINESS_NAME} showroom location on Google Maps`}
              src={GOOGLE_MAPS_EMBED_URL}
              width="100%"
              height="340"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </>
      ),
    },
    {
      heading: 'What will you see at the showroom?',
      body: (
        <ul>
          <li>30+ finished sofa models - sit, recline, feel cushion firmness</li>
          <li>300+ fabric swatches across velvet, leather, cotton, polyester</li>
          <li>Live frame samples - see what is inside your sofa before you buy</li>
          <li>Foam density samples - feel the difference between 28D, 32D, and 40D</li>
          <li>Recliner mechanisms to test (manual and powered)</li>
          <li>The active workshop behind the showroom - meet your craftsmen</li>
        </ul>
      ),
    },
    {
      heading: 'Which Bengaluru areas does this showroom serve?',
      body: <p>From the HBR Layout location we serve customers across the city. Below are typical drive times and delivery coverage.</p>,
    },
    {
      heading: 'Do I need an appointment to visit?',
      body: <p>Walk-ins are welcome, but a quick WhatsApp booking on {PHONE_PRIMARY} means our designer will be free to walk you through fabrics and configurations. Saturdays are busiest - we recommend morning slots.</p>,
    },
    {
      heading: 'Can I bring my room dimensions to the showroom?',
      body: <p>Yes - bring photos and a rough sketch with measurements (length, width, ceiling height, door width). Our designer will draft a layout on the spot and quote within 30 minutes for standard configurations.</p>,
    },
  ],
  tableInsertAfter: 1,
  table: {
    caption: 'Drive times and delivery coverage from HBR Layout',
    headers: ['Area', 'Approx drive time', 'Delivery charge'],
    rows: [
      ['Nagawara, Manyata Tech Park, Hennur, Kalyan Nagar, Kammanahalli, Banaswadi, Lingarajapuram', '10-15 min', 'Free'],
      ['Thanisandra, Horamavu, Hebbal, RT Nagar, Jakkur, Yelahanka', '15-30 min', 'Free'],
      ['Frazer Town, Cox Town, Benson Town, Indiranagar, MG Road, Brigade Road, Ashok Nagar, UB City', '25-40 min', 'Free'],
      ['HAL Old Airport Road, KR Puram, Marathahalli, Whitefield, Brookefield', '35-55 min', 'Free'],
      ['Rajajinagar, Vijayanagar, Jayanagar, Madiwala, Koramangala, HSR Layout', '40-60 min', 'Free'],
      ['Bommasandra, Sarjapur, Electronic City', '60-75 min', 'Free'],
      ['Outside Bengaluru (Karnataka)', 'Same / next day', '₹500-₹3,000'],
    ],
  },
  faqs: [
    { q: 'What are the showroom timings?', a: `${HOURS_SUMMARY}. We are closed on major public holidays only - check WhatsApp ${PHONE_PRIMARY} before visiting on a holiday.` },
    { q: 'Is there parking at the HBR Layout showroom?', a: 'Yes - free 2-wheeler parking in front of the showroom and on-street 4-wheeler parking along the 3rd Block service road. Weekdays are easiest; Saturday afternoons can be busy.' },
    { q: 'Can I bring my interior designer or architect?', a: 'Absolutely - we welcome architects and designers and offer trade pricing on volume orders. Bring drawings and we will produce technical sketches for client approval.' },
    { q: 'Do you have ready-to-take-home sofas at the showroom?', a: 'Most of our display models are sold; everything we sell is made-to-order for the right size and fabric. We occasionally have shop-soiled or display pieces at discount - ask our team on visit.' },
    { q: 'Is the workshop visible from the showroom?', a: 'Yes - the workshop is attached. You can see frames being built, foam being cut, and upholstery being stitched. We are happy to walk you through the process.' },
    { q: 'Can I pay at the showroom?', a: 'Yes - card, UPI, bank transfer, and cash are all accepted. EMI is available on most credit cards. A 40% advance confirms your order.' },
  ],
  schemaType: 'service',
  whatsappMessage: "Hi, I'd like to visit the HBR Layout showroom. Can you confirm timing?",
  relatedLinks: [
    { label: 'Book a showroom visit', href: '/book-showroom-visit' },
    { label: 'Request a quote', href: '/request-quote' },
    { label: 'Sofa delivery across Bengaluru', href: '/sofa-delivery-bangalore-areas' },
    { label: 'Sofa sets in Bengaluru', href: '/sofa-sets-bengaluru' },
  ],
};

const SofaShopHbrLayout = () => <LandingPageLayout data={data} />;
export default SofaShopHbrLayout;