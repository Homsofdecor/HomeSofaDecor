import { HERO_CURVED_SECTIONAL, HERO_PREMIUM_LIVING, HERO_LIVING_ROOM, HERO_TERRACOTTA } from './heroAssets';

export interface HeroSlide {
  eyebrow: string;
  heading: string;
  sub: string;
  cta: string;
  link: string;
  image: string;
  mobileImage?: string;
  imageClassName: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    eyebrow: 'Handcrafted in Bengaluru',
    heading: 'Premium Custom Sofas in Bengaluru',
    sub: 'Handcrafted comfort for your living space, built to order in our HBR Layout workshop.',
    cta: 'Explore Collection',
    link: '/products',
    image: HERO_PREMIUM_LIVING,
    mobileImage: HERO_CURVED_SECTIONAL,
    imageClassName: 'object-[50%_52%] sm:object-center',
  },
  {
    eyebrow: 'Bespoke Manufacturing',
    heading: 'Custom Manufacturing - Your Design, Our Craft',
    sub: 'Get a sofa built exactly to your specifications - size, fabric, finish and comfort.',
    cta: 'Get Quote',
    link: '/contact',
    image: HERO_LIVING_ROOM,
    mobileImage: HERO_CURVED_SECTIONAL,
    imageClassName: 'object-center',
  },
  {
    eyebrow: 'Upholstery & Interiors',
    heading: 'Sofa Upholstery & Interior Solutions',
    sub: 'Transform your home with expert upholstery and complete interior work.',
    cta: 'View Services',
    link: '/services',
    image: HERO_TERRACOTTA,
    mobileImage: HERO_TERRACOTTA,
    imageClassName: 'object-[58%_50%] sm:object-center',
  },
];
