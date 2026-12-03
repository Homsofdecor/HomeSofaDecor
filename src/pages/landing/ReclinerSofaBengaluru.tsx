import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';

const data: LandingPageData = {
  path: '/recliner-sofa-bengaluru',
  metaTitle: 'Recliner Sofa Bengaluru - Manual, Electric | Homsofadecor',
  metaDescription: 'Single, 2-seater, and 3-seater recliner sofas in Bengaluru from ₹35,000. Manual and electric options in leather and fabric. Custom-built in HBR Layout.',
  keywords: 'recliner sofa bengaluru, electric recliner, manual recliner sofa, recliner chair bangalore',
  breadcrumbs: [{ name: 'Recliner Sofa in Bengaluru' }],
  eyebrow: 'Recliners · Bengaluru',
  h1: 'Which Recliner Sofa Should You Buy in Bengaluru?',
  definition:
    'A recliner sofa is a seat with a reclining mechanism that tilts the backrest and lifts a footrest for full-body support. Homsofadecor builds manual and powered recliner sofas in Bengaluru from ₹35,000 in leather, leatherette, and fabric.',
  sections: [
    {
      heading: 'Manual vs powered recliner - which is right for you?',
      body: (
        <ul>
          <li><strong>Manual recliner</strong> - pull-handle or push-back mechanism. No electricity, lower cost, no service issues. Starts at ₹35,000 single-seater.</li>
          <li><strong>Powered recliner</strong> - motorised, button-controlled. Smoother, holds any angle, USB ports available. Starts at ₹55,000 single-seater.</li>
          <li><strong>Powered with headrest control</strong> - independently adjustable head and lumbar. Premium tier, from ₹85,000.</li>
        </ul>
      ),
    },
    {
      heading: 'What recliner configurations do we make?',
      body: (
        <ul>
          <li><strong>Single-seater recliner</strong> - one chair, full recline. Pairs with any existing sofa.</li>
          <li><strong>2-seater recliner</strong> - both seats recline independently. Great for couples.</li>
          <li><strong>3-seater recliner sofa</strong> - end seats recline; middle is fixed (or 3-recline on request).</li>
          <li><strong>Recliner sectional / L-shape</strong> - corner sofa with 2-3 reclining ends. Maximum lounge mode.</li>
        </ul>
      ),
    },
    {
      heading: 'What materials are used in recliner sofas?',
      body: (
        <p>Recliners take more punishment at hinge and seat-edge points. We use heavy-gauge steel mechanism frames sourced from established manufacturers, kiln-dried hardwood for the structural frame, and high-resilience 40-density seat foam. Upholstery options include top-grain leather, leatherette, and stain-resistant fabric.</p>
      ),
    },
    {
      heading: 'How much does a recliner sofa cost in Bengaluru?',
      body: <p>Recliner pricing varies most by mechanism type and upholstery. Below is our current price guide for Bengaluru delivery.</p>,
    },
    {
      heading: 'How do I maintain a recliner sofa?',
      body: (
        <ul>
          <li>Operate the recline mechanism only while seated to avoid stressing the hinge.</li>
          <li>Vacuum hinge area monthly; dust accumulation is the main cause of squeaks.</li>
          <li>For powered recliners, keep the transformer dry and unplug during travel.</li>
          <li>Lubricate manual mechanism annually with a silicone spray (we do this free on visit).</li>
        </ul>
      ),
    },
    {
      heading: 'How long does a recliner take to deliver?',
      body: <p>Manual recliners ship in 18-22 working days. Powered recliners need 25-30 days due to mechanism import lead time. Installation is included with Bengaluru delivery; a technician will demonstrate the mechanism in your home.</p>,
    },
  ],
  tableInsertAfter: 3,
  table: {
    caption: 'Recliner sofa price guide (Bengaluru, 2026)',
    headers: ['Configuration', 'Manual (Fabric)', 'Manual (Leather)', 'Powered (Leather)'],
    rows: [
      ['Single-seater', '₹35,000 - ₹45,000', '₹42,000 - ₹55,000', '₹55,000 - ₹75,000'],
      ['2-seater', '₹55,000 - ₹70,000', '₹65,000 - ₹85,000', '₹85,000 - ₹1,10,000'],
      ['3-seater', '₹75,000 - ₹95,000', '₹90,000 - ₹1,15,000', '₹1,15,000 - ₹1,45,000'],
      ['L-shape with recline', '₹1,10,000+', '₹1,35,000+', '₹1,65,000+'],
    ],
  },
  faqs: [
    { q: 'Are powered recliners worth the extra cost?', a: 'For daily users (more than 1 hour per day) yes - powered recliners hold any angle, reduce wear on the hinge, and are easier for older users. For occasional use, manual recliners offer 90% of the experience at 60% of the cost.' },
    { q: 'Do recliner sofas need wall clearance?', a: 'Most manual recliners need 12-18 inches behind the backrest to fully recline. We also build wall-hugger recliners that slide forward as they recline, needing just 4-6 inches behind - ideal for compact Bengaluru apartments.' },
    { q: 'What is the warranty on the recliner mechanism?', a: 'We offer a 2-year mechanism warranty and a 1-year warranty on the frame and upholstery. The motor on powered recliners carries a 1-year manufacturer warranty serviced directly by us.' },
    { q: 'Can I get USB ports on a recliner?', a: 'Yes - our powered recliners include twin USB-A ports as standard, with USB-C available on request. Cup holders and storage consoles can be added on the L-shape models.' },
  ],
  schemaType: 'collection',
  whatsappMessage: "Hi, I'm interested in a recliner sofa from Homsofadecor. Can you share options and pricing?",
  categorySlug: 'recliner-sofas',
  categoryLinkLabel: 'Browse all recliner sofas in our shop →',
  relatedLinks: [
    { label: 'Sofa sets in Bengaluru', href: '/sofa-sets-bengaluru' },
    { label: 'L-shape sofas in Bengaluru', href: '/l-shape-sofa-bengaluru' },
    { label: 'Sofa set price guide', href: '/sofa-set-price-bengaluru' },
    { label: 'Custom sofa manufacturers Bengaluru', href: '/custom-sofa-manufacturers-bengaluru' },
  ],
};

const ReclinerSofaBengaluru = () => <LandingPageLayout data={data} />;
export default ReclinerSofaBengaluru;