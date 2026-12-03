import { lazy, Suspense, useEffect, useState } from 'react';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import OptimizedImage from '@/components/OptimizedImage';
import { HERO_CURVED_SECTIONAL } from './heroAssets';

const HeroCarousel = lazy(() => import('./HeroCarousel'));

const FIRST_SLIDE = {
  heading: 'Premium Custom Sofas in Bengaluru',
  sub: 'Handcrafted Comfort for Your Living Space',
  cta: 'Explore Collection',
  link: '/products',
};

// aspect-[16/9] alone put the hero at 720px tall on a 1280px-wide desktop
// viewport before the header (105px) was even counted - the CTA button sat
// below the fold on a 1280x720 screen. lg: swaps to a fixed height that
// leaves headline, image and CTA inside the same viewport with the header.
const StaticHero = () => (
  <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:h-[560px] bg-muted">
    <OptimizedImage
      src={HERO_CURVED_SECTIONAL}
      alt={FIRST_SLIDE.heading}
      width={1920}
      height={1080}
      className="absolute inset-0 w-full h-full object-cover object-center"
      hero
    />
    <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 z-10 bg-gradient-to-t from-background via-background/85 to-transparent">
      <div className="container mx-auto">
        <h1 className="font-heading text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 max-w-2xl leading-tight">
          {FIRST_SLIDE.heading}
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base mb-4 max-w-xl">
          {FIRST_SLIDE.sub}
        </p>
        <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full px-10 shadow-lg">
          <Link to={FIRST_SLIDE.link}>{FIRST_SLIDE.cta}</Link>
        </Button>
      </div>
    </div>
  </div>
);

const HeroSection = () => {
  const [boot, setBoot] = useState(false);

  useEffect(() => {
    const w = window as any;
    const idle = w.requestIdleCallback || ((cb: any) => setTimeout(cb, 1200));
    const handle = idle(() => setBoot(true));
    return () => {
      if (w.cancelIdleCallback && typeof handle === 'number') w.cancelIdleCallback(handle);
    };
  }, []);

  return (
    <section className="relative">
      {boot ? (
        <Suspense fallback={<StaticHero />}>
          <HeroCarousel />
        </Suspense>
      ) : (
        <StaticHero />
      )}
    </section>
  );
};

export default HeroSection;