import { lazy, Suspense, useEffect, useState } from 'react';
import { HERO_SLIDES } from './heroSlides';
import { HERO_HEIGHT, HeroSlideContent } from './HeroSlideContent';

const HeroCarousel = lazy(() => import('./HeroCarousel'));

// Mirrors slide 0 of the carousel exactly so the lazy swap causes no layout shift.
const StaticHero = () => (
  <div className={HERO_HEIGHT}>
    <HeroSlideContent slide={HERO_SLIDES[0]} eager isFirst />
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
    <section className="relative" aria-label="Featured collections">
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
