import type { FaqItem } from '@/components/FaqSection';
import { ADDRESS_FULL, HOURS_SUMMARY } from '@/config/business';

// Each answer is a single self-contained paragraph, 40-60 words, so it can be
// lifted verbatim as a featured snippet or an AI-search answer card.
export const homepageFaqs: FaqItem[] = [
  {
    q: 'How much does a custom sofa cost in Bengaluru?',
    a: 'A custom sofa from Homsofadecor in Bengaluru starts at ₹12,000 for a compact 2-seater in fabric and goes up to about ₹56,000 for large L-shape sets, recliners and premium leather pieces. Final pricing depends on size, frame wood, upholstery, foam density and finish - you get a firm written quote within 30 minutes.',
  },
  {
    q: 'What materials do you use for sofa manufacturing?',
    a: 'We build every sofa on a seasoned hardwood frame - teak, sheesham or engineered ply - with 32D or 40D high-resilience foam, 8-gauge zigzag springs and jute webbing. Upholstery choices include Italian PU leather, genuine leather, velvet, chenille, cotton weave, and 300+ fabric swatches available at the HBR Layout showroom.',
  },
  {
    q: 'Do you offer free delivery in HBR Layout and across Bengaluru?',
    a: 'Yes. Free doorstep delivery and installation is included across HBR Layout, Nagawara, Manyata Tech Park, Kalyan Nagar, Kammanahalli, Hennur, Banaswadi, Thanisandra, Hebbal, Horamavu, RT Nagar, Jakkur, Yelahanka, Lingarajapuram, Frazer Town, Cox Town, Benson Town, Indiranagar, HAL Old Airport Road, KR Puram, Ashok Nagar, MG Road, Brigade Road, UB City, Marathahalli, Rajajinagar, Vijayanagar, Jayanagar, Madiwala and Bommasandra.',
  },
  {
    q: 'How long does custom sofa manufacturing take?',
    a: 'Custom sofa manufacturing at Homsofadecor typically takes 15 to 25 working days from order confirmation to delivery in Bengaluru. Standard catalogue pieces in stock fabric ship in 10-15 days, while large L-shape sets, recliners or fully bespoke designs with imported fabric can take up to 4 weeks. A firm timeline is confirmed on order.',
  },
  {
    q: "Where is Homsofadecor's sofa showroom in Bengaluru?",
    a: `Homsofadecor's showroom and workshop are at ${ADDRESS_FULL}. Visit ${HOURS_SUMMARY} to see 30+ live sofa samples, 300+ fabrics and meet the craftsmen who will build your sofa.`,
  },
  {
    q: 'What warranty do you offer on sofas and upholstery?',
    a: 'Homsofadecor offers a 5-year structural warranty on the wooden sofa frame and a 1-year warranty on upholstery workmanship. Fabric and leather are covered by the specific material manufacturer terms. Damage from misuse, water, sharp objects or pets is not covered. Warranty is honoured on-site anywhere in Bengaluru.',
  },
];