import type { FaqItem } from '@/components/FaqSection';

const defaultFaqs: FaqItem[] = [
  {
    q: 'What is the difference between velvet, leather, and fabric sofas?',
    a: 'Velvet sofas offer a soft, luxurious feel and rich colour. Leather sofas are durable, easy to wipe clean, and develop a patina with age. Standard fabric sofas are the most affordable and come in the widest range of colours and weaves. Homsofadecor offers all three at our HBR Layout showroom.',
  },
  {
    q: 'How many seater sofa do I need for my living room size?',
    a: 'A 2-seater suits rooms under 120 sq ft. A 3-seater or 3+2 set works for 150 to 250 sq ft living rooms. L-shape or U-shape sets are ideal for 250 sq ft and above. Our HBR Layout team can recommend the exact configuration based on your room measurements.',
  },
  {
    q: 'How do I clean and maintain a velvet sofa?',
    a: 'Vacuum a velvet sofa weekly using a soft brush attachment to lift dust. Blot spills immediately with a clean dry cloth, never rub. For deeper cleaning, use a velvet-safe upholstery cleaner once every six months. Keep the sofa out of direct sunlight to prevent the pile from fading.',
  },
  {
    q: 'Are wooden frame sofas better than metal frame sofas?',
    a: 'Solid wood frames (teak, sheesham, or hardwood ply) are stronger, quieter, and last 10+ years with proper care, making them the preferred choice for premium sofas. Metal frames are lighter and cheaper but can squeak over time. Every Homsofadecor sofa is built on a kiln-dried hardwood frame.',
  },
  {
    q: 'Can I customise the fabric and colour of a sofa?',
    a: 'Yes. Every sofa in our catalogue can be ordered in your choice of fabric, colour, and finish. Bring a swatch, share a Pinterest image, or pick from over 200 fabric and leather samples at our HBR Layout showroom. We will then build the sofa to your exact specification.',
  },
  {
    q: 'What warranty do you offer on sofas at Homsofadecor?',
    a: 'Homsofadecor offers a 5-year structural warranty on the wooden sofa frame and a 1-year warranty on upholstery workmanship. Fabric and leather are covered by the manufacturer terms of the specific material chosen. Damage from misuse, water, or pets is not covered.',
  },
];

const sofaCumBedFaqs: FaqItem[] = [
  {
    q: 'What is a sofa cum bed and is it worth buying?',
    a: 'A sofa cum bed is a convertible sofa that folds out into a sleeping surface. It is ideal for studio apartments, guest rooms, and small homes where a separate bed is impractical. Homsofadecor sofa cum beds use durable click-clack mechanisms and high-density foam for daily use.',
  },
  ...defaultFaqs.slice(0, 5),
];

const reclinerFaqs: FaqItem[] = [
  {
    q: 'Are leather recliners better than fabric recliners?',
    a: 'Leather recliners are easier to wipe clean and resist stains, making them ideal for living rooms. Fabric recliners feel warmer in winter, are more affordable, and come in more colours. Both have the same recline mechanism quality at Homsofadecor. Choose based on look and feel.',
  },
  {
    q: 'How much space does a recliner sofa need to fully open?',
    a: 'A single-seater recliner needs about 18 inches of clearance behind and 36 inches in front to fully extend. A 3-seater recliner sofa needs the same clearance per seat. Plan your living room layout accordingly, or ask our HBR Layout team for room-fit advice before ordering.',
  },
  ...defaultFaqs.slice(0, 4),
];

const woodenSofaFaqs: FaqItem[] = [
  {
    q: 'Which wood is best for a wooden sofa frame?',
    a: 'Teak is the gold standard for sofa frames: dense, weather-resistant, and lasts 20+ years. Sheesham (Indian rosewood) is a strong, affordable alternative. Kiln-dried hardwood ply is used in modern designs for strength at lower weight. Homsofadecor uses all three, depending on the model.',
  },
  ...defaultFaqs.slice(0, 5),
];

export const categoryFaqs: Record<string, FaqItem[]> = {
  'sofa-cum-bed': sofaCumBedFaqs,
  'sofa-cum-beds': sofaCumBedFaqs,
  'recliner-sofa': reclinerFaqs,
  'recliner-sofas': reclinerFaqs,
  'recliner': reclinerFaqs,
  'wooden-sofa': woodenSofaFaqs,
  'wooden-sofas': woodenSofaFaqs,
};

export const getCategoryFaqs = (slug?: string | null): FaqItem[] => {
  if (slug && categoryFaqs[slug]) return categoryFaqs[slug];
  return defaultFaqs;
};