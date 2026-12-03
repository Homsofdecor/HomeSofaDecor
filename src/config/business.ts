/**
 * Single source of truth for HomSofaDecor's business and contact details.
 *
 * Name, address, coordinates, map link and review link match the Google
 * Business Profile (place ID below). Phones and hours were confirmed by the
 * owner on 2026-10-08. Every page, component, schema block, meta description
 * and FAQ answer imports from here - never hardcode an address, phone number,
 * opening hours or map link anywhere else.
 *
 * Fields still waiting on an owner decision stay `null` (see the bottom of
 * this file and CLIENT-INPUTS.md): a component reading one must omit the
 * claim rather than pick one of the conflicting values it used to carry.
 */

export const BUSINESS_NAME = 'HomSofaDecor';
export const SITE_URL = 'https://homsofadecor.com';
export const LOGO_URL = `${SITE_URL}/logo.png`;

// --- Phones: primary first everywhere, secondary second ---
// Display text, tel: form (also used in schema) and wa.me form of each number.
export const PHONE_PRIMARY = '+91 9741194217';
export const PHONE_PRIMARY_TEL = '+919741194217';
export const PHONE_PRIMARY_WA = '919741194217';
export const PHONE_SECONDARY = '+91 8217671742';
export const PHONE_SECONDARY_TEL = '+918217671742';
export const PHONE_SECONDARY_WA = '918217671742';

export const EMAIL = 'info@homsofadecor.com';

// Separate from EMAIL above: this is where internal lead/order notifications
// get delivered (never shown to customers). Changed 2026-10-02 - the previous
// inbox stopped working; see CHANGELOG-CLIENT.md.
export const ADMIN_NOTIFICATION_EMAIL = 'homsofadecor@gmail.com';

// Inbox for leads from the Google Ads landing pages (/*-lp routes). Kept apart
// from ADMIN_NOTIFICATION_EMAIL so paid-lead alerts do not mix with orders.
export const ADS_LEAD_EMAIL = 'homsofadecor7860@gmail.com';

// Google Ads conversion ("Submit lead form") fired on /thank-you-sofa.
export const ADS_CONVERSION_SEND_TO = 'AW-18510815919/N8gECJmLyJsdEK_F0vpE';
// Secondary Google Ads conversions: a tap on Call or WhatsApp on the ad
// landing pages. Not counted as the primary lead, reported as "All conversions".
export const ADS_CONVERSION_CALL_SEND_TO = 'AW-18510815919/m_WNCKnLkqQdEK_F0vpE';
export const ADS_CONVERSION_WHATSAPP_SEND_TO = 'AW-18510815919/yRrUCI6DkaQdEK_F0vpE';
export const ADS_CONVERSION_DIRECTIONS_SEND_TO = 'AW-18510815919/CuXACJjmiaQdEK_F0vpE';

// --- Address (matches the Google Business Profile) ---
export const ADDRESS = {
  streetAddress: '25/2, 10th Main Rd, 3rd Block, HBR Layout',
  locality: 'Bengaluru',
  region: 'Karnataka',
  postalCode: '560043',
  country: 'IN',
};
export const ADDRESS_LINE_1 = ADDRESS.streetAddress;
export const ADDRESS_LINE_2 = `${ADDRESS.locality}, ${ADDRESS.region} ${ADDRESS.postalCode}`;
export const ADDRESS_FULL = `${ADDRESS_LINE_1}, ${ADDRESS_LINE_2}`;

// Primary Bengaluru neighbourhoods served with free doorstep delivery,
// home measurement / fabric sample visits, and workshop pickup/drop.
export const BENGALURU_SERVICE_AREA_GROUPS = [
  {
    zone: 'North Bengaluru (HBR Layout Hub)',
    areas: [
      'HBR Layout',
      'Nagawara',
      'Manyata Tech Park',
      'Kalyan Nagar',
      'Kammanahalli',
      'Hennur',
      'Banaswadi',
      'Thanisandra',
      'Hebbal',
      'Horamavu',
      'RT Nagar',
      'Jakkur',
      'Yelahanka',
      'Lingarajapuram',
    ],
  },
  {
    zone: 'Central Bengaluru',
    areas: ['Frazer Town', 'Cox Town', 'Benson Town', 'Ashok Nagar', 'MG Road', 'Brigade Road', 'UB City'],
  },
  {
    zone: 'East Bengaluru',
    areas: ['Indiranagar', 'HAL Old Airport Road', 'KR Puram', 'Marathahalli', 'Whitefield'],
  },
  {
    zone: 'South & South-East Bengaluru',
    areas: ['Jayanagar', 'Madiwala', 'Bommasandra', 'Koramangala', 'HSR Layout', 'Sarjapur', 'Electronic City'],
  },
  {
    zone: 'West Bengaluru',
    areas: ['Rajajinagar', 'Vijayanagar'],
  },
] as const;

export const BENGALURU_SERVICE_AREAS = BENGALURU_SERVICE_AREA_GROUPS.flatMap((g) => [...g.areas]);

// --- Hours ---
export const HOURS = {
  monSat: { opens: '09:00', closes: '19:00', label: '9 AM - 7 PM' },
  sunday: { opens: '10:00', closes: '16:00', label: '10 AM - 4 PM' },
};
export const HOURS_SUMMARY = `Monday to Saturday ${HOURS.monSat.label}, Sunday ${HOURS.sunday.label}`;

// --- Google Business Profile ---
export const GOOGLE_PLACE_ID = 'ChIJwS7yt0QXrjsR69kKTP4plu8';
export const GOOGLE_MAPS_URL = `https://www.google.com/maps/place/?q=place_id:${GOOGLE_PLACE_ID}`;
// The embed uses the listing's CID (the second half of its feature ID,
// 0x3bae1744b7f22ec1:0xef9629fe4c0ad9eb, in decimal). The briefed
// "?q=place_id:...&output=embed" form was tested on 2026-10-08 and Google's
// embed ignores it - it renders a zoomed-out world map with no business
// attached - while ?cid= resolves to the listing card and a pin on the showroom.
export const GOOGLE_CID = '17264032393745586667';
export const GOOGLE_MAPS_EMBED_URL = `https://maps.google.com/maps?cid=${GOOGLE_CID}&output=embed`;
export const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;
export const GEO = { latitude: 13.0319261, longitude: 77.625596 };

// Business profiles the site itself links to in the header. Every entry must
// stay a profile that exists - sameAs pointing at a dead profile weakens
// entity resolution rather than helping it.
export const SOCIAL = {
  facebook: 'https://www.facebook.com/profile.php?id=100089919216245',
  instagram: 'https://instagram.com/homsofadecor',
  youtube: 'https://youtube.com/@homsofadecor',
  pinterest: 'https://www.pinterest.com/shoaibfaraz7860/',
  x: 'https://x.com/ShoaibK58867369',
};
export const SOCIAL_PROFILES = Object.values(SOCIAL);

// --- Pricing & policy: confirmed where the existing site already says one
// consistent thing everywhere it's mentioned; pending where it doesn't. ---

// "GST is included in all quoted prices" (SofaSetPriceBengaluru.tsx, twice)
// and "inclusive of GST" (Terms.tsx) - no page anywhere says otherwise.
export const GST_TREATMENT: 'inclusive' = 'inclusive';

// "Free doorstep delivery and installation... within HBR Layout and across
// Bengaluru" (homepage FAQ, shop FAQ) + Checkout.tsx's own pincode logic
// (560xxx = 0). "Outside Bengaluru... 500-3,000 depending on distance,
// quoted before order confirmation" (shop FAQ) - no contradicting number
// found anywhere else.
export const DELIVERY_FEE = {
  withinBengaluru: 0,
  outsideBengaluru: { min: 500, max: 3000, note: 'depends on distance, quoted before order confirmation' },
};
export const INSTALLATION_INCLUDED = true;

// ReturnsPolicy.tsx already states one complete, non-conflicting policy:
// 7-day window (defects/wrong item/transit damage only), custom/made-to-order
// items excluded, free cancellation before dispatch, 5-7 working day refunds.
// Nothing elsewhere on the site contradicts it. Treated as confirmed - not
// re-stated here verbatim to avoid a second copy drifting out of sync;
// canonical text lives at /returns-policy.
export const RETURNS_POLICY_URL = '/returns-policy';

// --- Still pending owner input - see CLIENT-INPUTS.md section 1 ---

// Product pages say 5-year; checkout says 2-year frame-only.
export const WARRANTY_TERMS: string | null = null;

// Homepage says 12,000; llms.txt says 13,000.
export const ENTRY_PRICE_INR: number | null = null;

// At least three different claims found: "2-4 hours" (Contact FAQ +
// ThankYouDialog), "24 hours" (FloatingEnquiry + RequestQuote), "a few
// hours" (ThankYou.tsx) - how fast we ACKNOWLEDGE an enquiry.
export const RESPONSE_TIME_HOURS: number | null = null;

// Separate from the above: how fast we deliver a firm, priced quote. The
// homepage FAQ's "30 minutes" is the only claim found for this specific
// stage - not corroborated elsewhere, not contradicted elsewhere either, but
// one unverified claim isn't enough to promote to confirmed.
export const QUOTE_PREPARATION_TIME: string | null = null;

// Manufacturing lead time: found double digits of different specific ranges
// across the ~15 SEO landing pages (15-21, 15-25, 18-22, 18-25, 20-28, 25-30,
// 25-35 working days; 4-6 weeks; 8-12 weeks for full interiors) - every page
// appears to have been written with its own plausible-sounding number rather
// than one shared figure. Needs real ranges split at minimum by: in-stock/
// entry configuration vs standard custom vs complex/premium custom.
export const MANUFACTURING_LEAD_TIME: { min: number; max: number; unit: 'days' | 'weeks' } | null = null;

// Transit/delivery time after manufacturing is complete - distinct from the
// above. ShippingPolicy.tsx has real-looking numbers (Bengaluru 3-7 days,
// other Karnataka 5-10, rest of India 7-14) that don't obviously conflict
// with anything else found, but weren't corroborated by a second source
// either, so left pending rather than promoted on one page's say-so alone.
export const TRANSIT_TIME_DAYS: { bengaluru: [number, number]; karnataka: [number, number]; restOfIndia: [number, number] } | null = null;
