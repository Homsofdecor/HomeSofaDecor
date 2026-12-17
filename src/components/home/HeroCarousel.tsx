import { useEffect, useRef, useState } from 'react';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import type { CarouselApi } from '@/components/ui/carousel';
import { HERO_SLIDES } from './heroSlides';
import { HERO_HEIGHT, HeroSlideContent } from './HeroSlideContent';
import { cn } from '@/lib/utils';

const HeroCarousel = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const autoplay = useRef(Autoplay({ delay: 6000, stopOnInteraction: false }));

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => { api.off('select', onSelect); };
  }, [api]);

  return (
    <Carousel setApi={setApi} plugins={[autoplay.current]} opts={{ loop: true }} className="w-full">
      <CarouselContent className="-ml-0">
        {HERO_SLIDES.map((slide, i) => (
          <CarouselItem key={slide.heading} className="pl-0">
            <div className={HERO_HEIGHT}>
              {/* Slide 0 is the LCP element: eager, high priority, AVIF/WebP via OptimizedImage. */}
              <HeroSlideContent slide={slide} eager={i === 0} isFirst={i === 0} />
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>

      <div className="absolute bottom-5 inset-x-0 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-black/30 backdrop-blur-md px-2 py-2 ring-1 ring-white/15">
          {HERO_SLIDES.map((slide, i) => (
            <button
              key={slide.heading}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`Go to slide ${i + 1}: ${slide.heading}`}
              aria-current={current === i ? 'true' : undefined}
              className={cn(
                'relative h-2 rounded-full transition-all duration-300 after:absolute after:-inset-2 after:content-[""]',
                current === i ? 'w-7 bg-[hsl(36_60%_62%)]' : 'w-2 bg-white/50 hover:bg-white/80'
              )}
            />
          ))}
        </div>
      </div>

      <div className="hidden sm:flex absolute bottom-7 right-6 lg:right-10 z-20 items-center gap-2 text-[11px] font-medium tracking-[0.25em] text-white/70" aria-hidden="true">
        <span className="text-white">0{current + 1}</span>
        <span className="h-px w-6 bg-white/40" />
        <span>0{HERO_SLIDES.length}</span>
      </div>
    </Carousel>
  );
};

export default HeroCarousel;
