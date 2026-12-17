import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import OptimizedImage from '@/components/OptimizedImage';
import { ArrowRight, Phone } from 'lucide-react';
import { PHONE_PRIMARY, PHONE_PRIMARY_TEL } from '@/config/business';
import type { HeroSlide } from './heroSlides';

export const HERO_HEIGHT =
  'relative w-full h-[76svh] min-h-[520px] max-h-[700px] md:h-[600px] md:max-h-none lg:h-[640px] overflow-hidden bg-primary';

interface HeroSlideContentProps {
  slide: HeroSlide;
  eager?: boolean;
  isFirst?: boolean;
}

export const HeroSlideContent = ({ slide, eager = false, isFirst = false }: HeroSlideContentProps) => {
  const HeadingTag = isFirst ? 'h1' : 'p';
  return (
    <>
      <OptimizedImage
        src={slide.image}
        mobileSrc={slide.mobileImage}
        alt={slide.heading}
        width={2000}
        height={1125}
        className={`absolute inset-0 w-full h-full object-cover ${slide.imageClassName}`}
        hero={eager}
      />
      {/* Legibility scrim - darker on the left where the copy sits */}
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(156_38%_8%)]/96 via-[hsl(156_38%_8%)]/70 to-[hsl(156_38%_8%)]/12" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[hsl(156_38%_8%)]/80 to-transparent" aria-hidden="true" />

      <div className="relative z-10 container mx-auto px-5 sm:px-8 h-full flex items-center">
        <div className="max-w-2xl pb-16 sm:pb-12">
          <span className="inline-flex items-center gap-3 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.26em] text-[hsl(36_62%_73%)]">
            <span className="h-px w-8 bg-[hsl(36_62%_73%)]/70" aria-hidden="true" />
            {slide.eyebrow}
          </span>
          <HeadingTag className="mt-4 max-w-[14ch] font-display text-[34px] leading-[1.06] font-semibold text-[hsl(40_40%_97%)] text-balance sm:max-w-2xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[60px]">
            {slide.heading}
          </HeadingTag>
          <p className="mt-4 sm:mt-5 max-w-xl text-sm sm:text-base md:text-lg leading-relaxed text-white/80">
            {slide.sub}
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-full px-7 sm:px-8 h-12 text-sm font-semibold tracking-wide bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-lg shadow-black/25"
            >
              <Link to={slide.link}>
                {slide.cta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full px-6 h-12 text-sm border-white/35 bg-white/5 text-white hover:bg-white/15 hover:text-white backdrop-blur-sm"
            >
              <a href={`tel:${PHONE_PRIMARY_TEL}`}>
                <Phone className="h-4 w-4" aria-hidden="true" />
                {PHONE_PRIMARY}
              </a>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
