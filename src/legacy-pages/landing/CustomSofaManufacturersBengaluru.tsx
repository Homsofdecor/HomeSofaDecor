import LandingPageLayout, { LandingPageData } from '@/components/seo/LandingPageLayout';

const data: LandingPageData = {
  path: '/custom-sofa-manufacturers-bengaluru',
  metaTitle: 'Custom Sofa Manufacturers in Bengaluru | Homsofadecor',
  metaDescription: 'Custom-built sofas in Bengaluru, made-to-order in our HBR Layout workshop. Choose size, fabric, foam grade, finish. Design consult, 15-21 day delivery.',
  keywords: 'custom sofa manufacturers bengaluru, made to order sofa bangalore, bespoke sofa, sofa manufacturer bangalore',
  breadcrumbs: [{ name: 'Custom Sofa Manufacturers Bengaluru' }],
  eyebrow: 'Custom Manufacturing · Bengaluru',
  h1: 'How to Buy a Custom Sofa from a Bengaluru Manufacturer',
  definition:
    'A custom sofa is built to your exact dimensions, fabric, foam grade, and finish - no off-the-shelf sizes. Homsofadecor is a Bengaluru-based custom sofa manufacturer with an HBR Layout workshop, building 300+ sofas a year from ₹22,000 with 15-21 day lead times.',
  sections: [
    {
      heading: 'Why buy from a custom sofa manufacturer instead of a brand store?',
      body: (
        <ul>
          <li><strong>Right size, every time</strong> - we measure to your wall and ceiling; no awkward gaps or unusable corners.</li>
          <li><strong>No middleman markup</strong> - same materials at 30-40% lower cost than national brand showrooms.</li>
          <li><strong>Pick your foam grade</strong> - branded sofas hide this. We let you choose 28D, 32D, 40D, or memory layer.</li>
          <li><strong>Direct after-sales</strong> - one call to the same workshop that built your sofa for re-cushioning or re-upholstery.</li>
          <li><strong>One-of-a-kind look</strong> - 300+ fabrics, your colour, your finish.</li>
        </ul>
      ),
    },
    {
      heading: 'What is our made-to-order process?',
      body: (
        <ol>
          <li><strong>Free consultation</strong> - share room photos, dimensions, and your brief over WhatsApp or visit our HBR Layout showroom.</li>
          <li><strong>Design proposal</strong> - we send sketches, fabric swatches, and a fixed quote within 48 hours.</li>
          <li><strong>40% advance</strong> - confirms the order; we begin procurement.</li>
          <li><strong>Manufacturing (15-21 working days)</strong> - frame build, foam fill, upholstery, finishing, QC.</li>
          <li><strong>Photo approval</strong> - we share a finished-sofa photo before dispatch.</li>
          <li><strong>Delivery &amp; installation</strong> - balance on delivery; our team assembles in-room and walks you through care.</li>
        </ol>
      ),
    },
    {
      heading: 'What can you customise on a Homsofadecor sofa?',
      body: <p>Below is our spec menu. Mix and match - every choice is visible on the final quote.</p>,
    },
    {
      heading: 'How big is our fabric library?',
      body: <p>We stock 300+ fabric swatches in-house across velvet, leatherette, top-grain leather, cotton, linen, polyester, jacquard, and chenille. If you have a Pinterest reference or a fabric you saw elsewhere, share it - we can source it or match it.</p>,
    },
    {
      heading: 'What are the payment terms?',
      body: (
        <ul>
          <li><strong>40% advance</strong> on order confirmation (UPI, card, bank transfer, EMI on cards).</li>
          <li><strong>30% on photo approval</strong> just before dispatch.</li>
          <li><strong>30% on delivery</strong> after in-room inspection.</li>
          <li>EMI available on credit cards (3 / 6 / 9 / 12 months).</li>
        </ul>
      ),
    },
    {
      heading: 'What if I do not like the finished sofa?',
      body: <p>The photo-approval step before dispatch is your protection - if the build does not match the spec, we fix it at our cost before delivery. After delivery, any workmanship defect is covered by our 1-year warranty. For genuine fit/colour mismatches we offer free re-upholstery within 7 days of delivery.</p>,
    },
    {
      heading: 'What is included with every custom sofa?',
      body: (
        <ul>
          <li>Free in-home or showroom design consultation</li>
          <li>Kiln-dried hardwood frame, sinuous-spring or webbing suspension</li>
          <li>HR foam cushions of your chosen density</li>
          <li>Removable, washable cushion covers</li>
          <li>Free delivery and installation within Bengaluru</li>
          <li>1-year frame warranty, 6 months on fabric &amp; upholstery</li>
        </ul>
      ),
    },
  ],
  tableInsertAfter: 2,
  table: {
    caption: 'What you can customise on a Homsofadecor sofa',
    headers: ['Component', 'Options'],
    rows: [
      ['Configuration', '2-seater, 3-seater, 3+2, 3+1+1, L-shape, U-shape, sectional, recliner, sofa-cum-bed'],
      ['Dimensions', 'Exact-to-the-inch sizing for your room'],
      ['Frame wood', 'Kiln-dried teak, sheesham, mango, rubberwood'],
      ['Suspension', 'Sinuous (S-spring), elastic webbing, eight-way hand-tied'],
      ['Seat foam', '28D / 32D (standard) / 40D / memory-foam top layer'],
      ['Upholstery', '300+ fabric, leatherette, top-grain leather, or COM (your fabric)'],
      ['Legs', 'Wooden tapered, metal hairpin, chrome, hidden castor'],
      ['Cushion covers', 'Fixed, removable, fully washable'],
      ['Add-ons', 'Lift-up storage, USB ports, headrest pillow, recliner mechanism'],
    ],
  },
  faqs: [
    { q: 'How long does a custom sofa take to make in Bengaluru?', a: 'Standard configurations in stock fabrics take 15-21 working days at Homsofadecor. Complex pieces (carved wood, imported leather, recliner mechanisms) take 25-35 days. We share weekly progress photos for orders over ₹40,000.' },
    { q: 'Do I need to visit the showroom to order a custom sofa?', a: 'No - many of our orders are placed entirely over WhatsApp. We courier fabric swatches free within Karnataka, share design sketches, and you approve from home. A showroom visit is recommended for orders above ₹50,000 so you can feel the materials.' },
    { q: 'What is the minimum order value for a custom sofa?', a: 'There is no minimum value, but most of our custom orders start around ₹22,000 for a 2-seater. Below that, our ready-to-ship range is a better fit.' },
    { q: 'Can you copy a sofa I saw online?', a: 'Yes - share the photo or Pinterest link, your dimensions, and your fabric preference. We will re-engineer the design with our own framing and quote within 48 hours. Note: we will not copy a specific designer\'s registered model verbatim, but we can build closely inspired pieces.' },
    { q: 'Do you make office or commercial sofas?', a: 'Yes - we manufacture for cafés, salons, hotels, and offices across Bengaluru. We have done bulk orders for co-working spaces in HSR and Whitefield. Pricing is volume-discounted.' },
    { q: 'What happens if my sofa needs repair after the warranty?', a: 'We service Homsofadecor sofas for life at cost-only rates. Re-cushioning is typically ₹2,500-₹4,000 per seat; re-upholstery starts at ₹12,000 for a 3-seater. Same-day pickup, 5-7 day turnaround.' },
    { q: 'Do you ship custom sofas outside Bengaluru?', a: 'Yes - across Karnataka and pan-India through trusted transport partners. Outstation transport is quoted separately. We have shipped to Chennai, Hyderabad, Mumbai, Pune, Mysuru, and Mangaluru.' },
  ],
  schemaType: 'service',
  whatsappMessage: "Hi, I'd like to order a custom sofa from Homsofadecor. Can we start a design consultation?",
  relatedLinks: [
    { label: 'Sofa sets in Bengaluru', href: '/sofa-sets-bengaluru' },
    { label: 'Wooden sofas', href: '/wooden-sofa-bengaluru' },
    { label: 'L-shape sofas', href: '/l-shape-sofa-bengaluru' },
    { label: 'Recliner sofas', href: '/recliner-sofa-bengaluru' },
    { label: 'Sofa cum beds', href: '/sofa-cum-bed-bengaluru' },
    { label: 'Our craftsmanship process', href: '/our-craftsmanship' },
    { label: 'Sofa set price guide', href: '/sofa-set-price-bengaluru' },
    { label: 'Visit our HBR Layout showroom', href: '/sofa-shop-hbr-layout' },
  ],
};

const CustomSofaManufacturersBengaluru = () => <LandingPageLayout data={data} />;
export default CustomSofaManufacturersBengaluru;