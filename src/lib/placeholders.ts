// Centralized placeholder images - local product photos + Unsplash fallbacks
export const PLACEHOLDER_IMAGES = {
  // Hero slides
  hero1: '/images/sofas/sofa-1.jpg',
  hero2: '/images/sofas/sofa-8.jpg',
  hero3: '/images/sofas/sofa-14.jpg',

  // Products
  product1: '/images/sofas/sofa-1.jpg',
  product2: '/images/sofas/sofa-2.jpg',
  product3: '/images/sofas/sofa-3.jpg',
  product4: '/images/sofas/sofa-4.jpg',
  product5: '/images/sofas/sofa-5.jpg',
  product6: '/images/sofas/sofa-6.jpg',
  product7: '/images/sofas/sofa-7.jpg',
  product8: '/images/sofas/sofa-8.jpg',
  productDefault: '/images/sofas/sofa-1.jpg',

  // Categories (each visually distinct)
  category1: '/images/sofas/sofa-1.jpg',
  category2: '/images/sofas/sofa-3.jpg',
  category3: '/images/sofas/sofa-5.jpg',
  category4: '/images/sofas/sofa-7.jpg',
  category5: '/images/sofas/sofa-9.jpg',
  category6: '/images/sofas/sofa-11.jpg',
  category7: '/images/sofas/sofa-13.jpg',
  category8: '/images/sofas/sofa-15.jpg',
  categoryFallbacks: [
    '/images/sofas/sofa-1.jpg',
    '/images/sofas/sofa-3.jpg',
    '/images/sofas/sofa-5.jpg',
    '/images/sofas/sofa-7.jpg',
    '/images/sofas/sofa-9.jpg',
    '/images/sofas/sofa-11.jpg',
    '/images/sofas/sofa-13.jpg',
    '/images/sofas/sofa-15.jpg',
  ] as readonly string[],

  // Services
  serviceCustom: '/images/sofas/sofa-8.jpg',
  serviceUpholstery: '/images/sofas/sofa-10.jpg',
  serviceCommercial: '/images/sofas/sofa-12.jpg',
  serviceInterior: '/images/sofas/sofa-14.jpg',
  serviceCarSeat: '/images/sofas/sofa-16.jpg',

  // About
  workshop: '/images/sofas/sofa-6.jpg',
  founder: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',

  // Blog
  blogDefault: '/images/sofas/sofa-2.jpg',

  // Location pages hero
  bengaluruHero: '/images/sofas/sofa-1.jpg',

  // 404
  notFound: '/images/sofas/sofa-4.jpg',
} as const;
