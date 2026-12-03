import { useEffect, useRef, useState } from 'react';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import type { CarouselApi } from '@/components/ui/carousel';
import OptimizedImage from '@/components/OptimizedImage';
import { HERO_CURVED_SECTIONAL, HERO_LIVING_ROOM, HERO_TERRACOTTA } from './heroAssets';

const slides = [
  {
    heading: 'Premium Custom Sofas in Bengaluru',
    sub: 'Handcrafted Comfort for Your Living Space',
    cta: 'Explore Collection',
    link: '/products',
    image: HERO_CURVED_SECTIONAL,
  },
  {
    heading: 'Custom Manufacturing - Your Design, Our Craft',
    sub: 'Get a sofa built exactly to your specifications',
    cta: 'Get Quote',
    link: '/contact',
    image: HERO_LIVING_ROOM,
  },
  {
    heading: 'Sofa Upholstery & Interior Solutions',
    sub: 'Transform your home with expert upholstery',
    cta: 'View Services',
    link: '/services',
    image: HERO_TERRACOTTA,
  },
];

// Slide 0 is the LCP element: eager, high priority, and routed through
// OptimizedImage so it gets AVIF/WebP and a responsive srcset like every other
// image on the site. It previously bypassed all of that with a raw <img>.
const EagerImg = ({ src, alt }: { src: string; alt: string }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={1920}
    height={1080}
    className="absolute inset-0 w-full h-full object-cover object-center"
    hero
  />
);

const HeroCarousel = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const autoplay = useRef(Autoplay({ delay: 5000, stopOnInteraction: false }));

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    api.on('select', onSelect);
    return () => { api.off('select', onSelect); };
  }, [api]);

  return (
    <Carousel setApi={setApi} plugins={[autoplay.current]} opts={{ loop: true }} className="w-full">
      <CarouselContent>
        {slides.map((slide, i) => (
          <CarouselItem key={i}>
            <div className="relative w-full aspect-[16/9] lg:aspect-auto lg:h-[560px] bg-muted">
              {i === 0 ? (
                <EagerImg src={slide.image} alt={slide.heading} />
              ) : (
                <OptimizedImage src={slide.image} alt={slide.heading} className="absolute inset-0 w-full h-full object-cover object-center" loading="lazy" />
              )}
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 md:p-8 z-10 bg-gradient-to-t from-background via-background/85 to-transparent">
                <div className="container mx-auto">
                  {i === 0 ? (
                    <h1 className="font-heading text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 max-w-2xl leading-tight">
                      {slide.heading}
                    </h1>
                  ) : (
                    <p className="font-heading text-xl sm:text-2xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 max-w-2xl leading-tight">
                      {slide.heading}
                    </p>
                  )}
                  <p className="text-muted-foreground text-sm sm:text-base mb-4 max-w-xl">{slide.sub}</p>
                  <Button asChild size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full px-10 shadow-lg">
                    <Link to={slide.link}>{slide.cta}</Link>
                  </Button>
                </div>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => api?.scrollTo(i)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${current === i ? 'bg-secondary w-8' : 'bg-foreground/30'}`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </Carousel>
  );
};

export default HeroCarousel;