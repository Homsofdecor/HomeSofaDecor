/** Valid /services/$slug pages. Kept separate so the route loader can
 *  validate a slug on the server and return a real 404 for unknown ones. */
export const SERVICE_SLUGS = [
  'custom-sofa-manufacturing',
  'sofa-upholstery',
  'commercial-upholstery',
  'interior-work',
  'car-seat-upholstery',
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

export const isServiceSlug = (slug?: string): slug is ServiceSlug =>
  !!slug && (SERVICE_SLUGS as readonly string[]).includes(slug);
