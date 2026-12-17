import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@/lib/use-server-fn';
import { getGalleryMediaFn, type GalleryItem } from '@/lib/next-actions';
import { Link } from '@/lib/router-compat';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const filterTabs = [
  { value: 'all', label: 'All' },
  { value: 'l-shape', label: 'L Shape' },
  { value: 'recliner', label: 'Recliner' },
  { value: 'leather', label: 'Leather' },
  { value: 'custom', label: 'Custom' },
  { value: 'upholstery', label: 'Upholstery' },
  { value: 'interior', label: 'Interior' },
];

const LOCAL_GALLERY: GalleryItem[] = [
  ['sofa-1', 'l-shape'],
  ['sofa-2', 'l-shape'],
  ['sofa-3', 'recliner'],
  ['sofa-4', 'recliner'],
  ['sofa-5', 'leather'],
  ['sofa-6', 'leather'],
  ['sofa-7', 'custom'],
  ['sofa-8', 'custom'],
  ['sofa-9', 'upholstery'],
  ['sofa-10', 'upholstery'],
  ['sofa-11', 'interior'],
  ['sofa-12', 'interior'],
  ['sofa-13', 'interior'],
  ['sofa-14', 'interior'],
].map(([id, folder]) => ({
  id: `local-${id}`,
  url: `/images/sofas/${id}.jpg`,
  alt_text: `HOMSOFADECOR ${folder} sofa craftsmanship in Bengaluru`,
  folder,
}));

const Gallery = ({ initialData }: { initialData?: GalleryItem[] }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const getGalleryMedia = useServerFn(getGalleryMediaFn);

  const { data: media } = useQuery({
    queryKey: ['gallery-media'],
    queryFn: () => getGalleryMedia(),
    initialData: initialData?.length ? initialData : undefined,
    staleTime: 5 * 60 * 1000,
  });

  const galleryItems = media?.length ? media : LOCAL_GALLERY;
  const filtered = galleryItems.filter(item => activeTab === 'all' || item.folder === activeTab);
  const lightboxOpen = lightboxIndex !== null && filtered.length > 0;

  return (
    <>
      <SEOHead
        title="Sofa Design Gallery - Bangalore Custom Sofa Makers"
        description="Browse 200+ real customer sofas made in our Bangalore workshop - L-shape, recliner, wooden & fabric designs. Get inspiration for your living room."
        keywords="sofa design gallery bangalore, sofa designs bengaluru, l shape sofa images, custom sofa photos"
        canonicalPath="/gallery"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Gallery', url: '/gallery' }]} />

      <section className="py-8 sm:py-12">
        <div className="container mx-auto px-4">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-secondary">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Gallery</span>
          </nav>

          <div className="text-center mb-10">
            <p className="text-secondary font-semibold tracking-[0.22em] text-[11px] mb-2.5 uppercase">Our Work</p>
            <h1 className="font-heading text-3xl md:text-[42px] font-semibold leading-tight text-foreground text-balance">Our Sofa Gallery - See Our Craftsmanship</h1>
            <span className="mx-auto mt-4 block h-px w-12 bg-secondary/60" aria-hidden="true" />
          </div>

          {/* Filter Tabs */}
          <div className="flex justify-center mb-10">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-wrap h-auto gap-1 rounded-full bg-muted p-1.5">
                {filterTabs.map(t => (
                  <TabsTrigger key={t.value} value={t.value} className="rounded-full px-4 py-1.5 text-xs sm:text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">{t.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {filtered.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {filtered.map((item, idx) => (
                <div
                  key={item.id}
                  className="break-inside-avoid rounded-xl overflow-hidden cursor-pointer group relative ring-1 ring-black/5"
                  onClick={() => setLightboxIndex(idx)}
                >
                  <OptimizedImage
                    src={item.url}
                    fallback={PLACEHOLDER_IMAGES.productDefault}
                    alt={
                      item.alt_text ||
                      `HOMSOFADECOR ${(item.folder || 'sofa').replace(/-/g, ' ')} craftsmanship - Bengaluru furniture project ${idx + 1}`
                    }
                    className="w-full transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[hsl(156_38%_8%)]/0 group-hover:bg-[hsl(156_38%_8%)]/35 transition-colors duration-300 flex items-center justify-center">
                    <span className="rounded-full bg-background/95 text-primary text-xs font-semibold px-4 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity">View</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">Gallery coming soon.</p>
              <p className="text-sm text-muted-foreground mt-2">We're uploading our best work. Check back shortly!</p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={() => setLightboxIndex(null)}>
        <DialogContent className="max-w-4xl p-0 bg-primary/95 border-none">
          {lightboxIndex !== null && filtered[lightboxIndex] && (
            <div className="relative flex items-center justify-center min-h-[60vh]">
              <OptimizedImage
                src={filtered[lightboxIndex].url}
                fallback={PLACEHOLDER_IMAGES.productDefault}
                alt={
                  filtered[lightboxIndex].alt_text ||
                  `HOMSOFADECOR ${(filtered[lightboxIndex].folder || 'sofa').replace(/-/g, ' ')} craftsmanship - Bengaluru furniture project ${lightboxIndex + 1}`
                }
                className="max-h-[80vh] max-w-full object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    aria-label="Previous image"
                    onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + filtered.length) % filtered.length); }}
                    className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center bg-background/90 rounded-full shadow-md hover:bg-background transition-colors"
                  >
                    <ChevronLeft className="h-6 w-6 text-foreground" />
                  </button>
                  <button
                    aria-label="Next image"
                    onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % filtered.length); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center bg-background/90 rounded-full shadow-md hover:bg-background transition-colors"
                  >
                    <ChevronRight className="h-6 w-6 text-foreground" />
                  </button>
                </>
              )}
              <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-primary-foreground text-sm">
                {lightboxIndex + 1} / {filtered.length}
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Gallery;
