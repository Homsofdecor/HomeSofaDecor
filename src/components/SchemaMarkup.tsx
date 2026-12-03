import {
  ADDRESS,
  BENGALURU_SERVICE_AREAS,
  BUSINESS_NAME,
  EMAIL,
  GEO,
  GOOGLE_MAPS_URL,
  HOURS,
  LOGO_URL,
  PHONE_PRIMARY_TEL as PHONE_PRIMARY,
  PHONE_SECONDARY_TEL as PHONE_SECONDARY,
  SITE_URL as BASE_URL,
  SOCIAL_PROFILES as SAME_AS,
} from '@/config/business';

// All values come from src/config/business.ts. The only business entity on
// any page is the FurnitureStore below (there is deliberately no separate
// sitewide Organization block - two entities with slightly different values
// is what the 2026-10-08 consistency pass removed).

const JsonLd = ({ data }: { data: object }) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
  />
);

export const FurnitureStoreSchema = () => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    '@id': `${BASE_URL}/#furniturestore`,
    name: BUSINESS_NAME,
    url: BASE_URL,
    logo: LOGO_URL,
    image: LOGO_URL,
    telephone: PHONE_PRIMARY,
    email: EMAIL,
    priceRange: '₹₹',
    description: 'Premium custom sofa and furniture maker/retailer in HBR Layout, Bengaluru. Showroom and workshop offering made-to-order sofas, recliners, sofa-cum-beds, and designer sofa sets.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: ADDRESS.streetAddress,
      addressLocality: ADDRESS.locality,
      addressRegion: ADDRESS.region,
      postalCode: ADDRESS.postalCode,
      addressCountry: ADDRESS.country,
    },
    geo: { '@type': 'GeoCoordinates', latitude: GEO.latitude, longitude: GEO.longitude },
    hasMap: GOOGLE_MAPS_URL,
    areaServed: [
      { '@type': 'City', name: 'Bengaluru' },
      ...BENGALURU_SERVICE_AREAS.map((area) => ({ '@type': 'Place', name: `${area}, Bengaluru` })),
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: HOURS.monSat.opens,
        closes: HOURS.monSat.closes,
      },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: HOURS.sunday.opens, closes: HOURS.sunday.closes },
    ],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: PHONE_PRIMARY, contactType: 'sales' },
      { '@type': 'ContactPoint', telephone: PHONE_SECONDARY, contactType: 'customer service' },
    ],
    sameAs: SAME_AS,
  }} />
);

// Backwards-compatible alias for existing imports.
export const LocalBusinessSchema = FurnitureStoreSchema;

export const WebSiteSchema = () => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BUSINESS_NAME,
    url: BASE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${BASE_URL}/products?search={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }} />
);

interface BreadcrumbItem { name: string; url: string; }
export const BreadcrumbSchema = ({ items }: { items: BreadcrumbItem[] }) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${BASE_URL}${item.url}`,
    })),
  }} />
);

interface ItemListProduct {
  name: string;
  url: string;
  image?: string;
  price?: number | null;
  salePrice?: number | null;
  inStock?: boolean;
}
export const ItemListSchema = ({ items }: { items: ItemListProduct[] }) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: item.name,
        url: `${BASE_URL}${item.url}`,
        ...(item.image ? { image: item.image } : {}),
        ...(item.price != null
          ? {
              offers: {
                '@type': 'Offer',
                price: item.salePrice ?? item.price,
                priceCurrency: 'INR',
                availability: item.inStock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
                url: `${BASE_URL}${item.url}`,
              },
            }
          : {}),
      },
    })),
  }} />
);

export const CollectionPageSchema = ({
  name,
  description,
  url,
}: { name: string; description: string; url: string }) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: `${BASE_URL}${url}`,
    isPartOf: { '@type': 'WebSite', name: BUSINESS_NAME, url: BASE_URL },
  }} />
);

interface ServiceSchemaProps { name: string; description: string; }
export const ServiceSchema = ({ name, description }: ServiceSchemaProps) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    provider: {
      '@type': 'FurnitureStore',
      '@id': `${BASE_URL}/#furniturestore`,
      name: BUSINESS_NAME,
      address: {
        '@type': 'PostalAddress',
        streetAddress: ADDRESS.streetAddress,
        addressLocality: ADDRESS.locality,
        addressRegion: ADDRESS.region,
        postalCode: ADDRESS.postalCode,
        addressCountry: ADDRESS.country,
      },
      telephone: PHONE_PRIMARY,
    },
    areaServed: [
      { '@type': 'City', name: 'Bengaluru' },
      ...BENGALURU_SERVICE_AREAS.map((area) => ({ '@type': 'Place', name: `${area}, Bengaluru` })),
    ],
  }} />
);

export const FAQSchema = ({ faqs }: { faqs: { q: string; a: string }[] }) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }} />
);

export const ArticleSchema = ({ headline, author, datePublished, dateModified, image, description }: {
  headline: string; author: string; datePublished: string | null; dateModified: string; image: string | null; description: string;
}) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline,
    author: { '@type': 'Person', name: author },
    datePublished,
    dateModified,
    image: image || LOGO_URL,
    publisher: {
      '@type': 'Organization',
      name: BUSINESS_NAME,
      url: BASE_URL,
      logo: { '@type': 'ImageObject', url: LOGO_URL, width: 600, height: 600 },
    },
    mainEntityOfPage: { '@type': 'WebPage' },
    description,
  }} />
);

export const ProductSchema = ({
  name, description, image, sku, price, salePrice, inStock, url,
  material, color, dimensions, stockStatus, aggregateRating,
}: {
  // sku is intentionally optional: an empty string is worse than omitting the
  // field, since it serializes as literal invalid data ("sku": "") instead of
  // the field simply being absent. See the 2026-09-22 product data audit -
  // all 71 products currently have no real SKU on file.
  name: string; description: string; image: string | string[]; sku?: string;
  price: number; salePrice?: number | null; inStock: boolean; url: string;
  material?: string | null; color?: string | null; dimensions?: string | null;
  stockStatus?: string | null;
  aggregateRating?: { ratingValue: number; reviewCount: number };
}) => {
  const images = Array.isArray(image) ? image : (image ? [image] : []);
  const availability =
    stockStatus === 'pre_order' ? 'https://schema.org/PreOrder'
    : inStock ? 'https://schema.org/InStock'
    : 'https://schema.org/OutOfStock';

  const additionalProperty: any[] = [];
  if (dimensions) additionalProperty.push({ '@type': 'PropertyValue', name: 'Dimensions', value: dimensions });

  return (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image: images,
    ...(sku ? { sku } : {}),
    brand: { '@type': 'Organization', name: BUSINESS_NAME },
    ...(material ? { material } : {}),
    ...(color ? { color } : {}),
    ...(additionalProperty.length ? { additionalProperty } : {}),
    offers: {
      '@type': 'Offer',
      price: salePrice || price,
      priceCurrency: 'INR',
      availability,
      url,
      seller: { '@type': 'Organization', name: BUSINESS_NAME },
    },
    ...(aggregateRating && aggregateRating.reviewCount >= 10
      ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: Number(aggregateRating.ratingValue.toFixed(1)), reviewCount: aggregateRating.reviewCount } }
      : {}),
  }} />
  );
};

export const PersonSchema = ({
  name, jobTitle, image, sameAs, knowsAbout,
}: { name: string; jobTitle: string; image?: string; sameAs?: string[]; knowsAbout?: string[] }) => (
  <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'Person',
    name,
    jobTitle,
    ...(image ? { image } : {}),
    worksFor: { '@type': 'Organization', name: BUSINESS_NAME, url: BASE_URL },
    ...(knowsAbout ? { knowsAbout } : {}),
    ...(sameAs ? { sameAs } : {}),
  }} />
);
