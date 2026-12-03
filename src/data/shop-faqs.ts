import type { FaqItem } from '@/components/FaqSection';
import { PHONE_PRIMARY } from '@/config/business';

// Catalog-focused FAQ for /products. Answers are 40-60 words for snippet
// extraction and matching FAQPage JSON-LD.
export const shopFaqs: FaqItem[] = [
  {
    q: 'How much does a sofa cost at Homsofadecor?',
    a: 'Sofas at Homsofadecor start at ₹12,000 for a compact 2-seater in fabric and go up to about ₹56,000 for large L-shape sets, recliners and premium leather pieces. Every listing on this page shows the exact price and any active discount - filter by budget using the price slider on the left.',
  },
  {
    q: 'What sofa categories can I buy?',
    a: `You can shop L-shape sofas, recliners (manual and motorised), wooden sofas, leather sofas, fabric sofas, sofa-cum-beds, chesterfields and modular sectionals. Use the category filter on the left to narrow the catalogue, or ask on WhatsApp ${PHONE_PRIMARY} for a fully bespoke design not shown online.`,
  },
  {
    q: 'What materials do you use for sofa manufacturing?',
    a: 'Every sofa is built on a seasoned hardwood frame (teak, sheesham or engineered ply) with 32D or 40D high-resilience foam, 8-gauge zigzag springs and jute webbing. Upholstery options include Italian PU leather, genuine leather, velvet, chenille, cotton weave and 300+ fabric swatches from top Indian and imported mills.',
  },
  {
    q: 'Do you offer free delivery in HBR Layout and Bengaluru?',
    a: 'Yes. Free doorstep delivery and installation is included across HBR Layout, Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Thanisandra, Hebbal, Horamavu, RT Nagar, Jakkur, Yelahanka, Lingarajapuram, Frazer Town, Cox Town, Benson Town, Indiranagar, HAL Old Airport Road, KR Puram, MG Road, Brigade Road, Ashok Nagar, UB City, Marathahalli, Rajajinagar, Vijayanagar, Jayanagar, Madiwala and Bommasandra. Outstation deliveries are ₹500-₹3,000.',
  },
  {
    q: 'How long does custom sofa manufacturing take?',
    a: 'Custom sofa manufacturing typically takes 15 to 25 working days from order confirmation to delivery in Bengaluru. In-stock catalogue pieces ship in 10-15 days, while large L-shape sets, recliners or fully bespoke designs with imported fabric can take up to 4 weeks. A firm timeline is confirmed at the time of order.',
  },
];