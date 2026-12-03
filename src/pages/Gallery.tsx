import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getGalleryMediaFn, type GalleryItem } from '@/lib/gallery.functions';
import { Link } from '@/lib/router-compat';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const filterTabs = [
  { value: 'all', label: 'All' },
  { value: 'l-shape', label: 'L Shape' },
  { value: 'recliner', label: 'Recliner' },
  { value: 'leather', label: 'Leather' },
  { value: 'custom', label: 'Custom' },
  { value: 'upholstery', label: 'Upholstery' },
  { value: 'interior', label: 'Interior' },
];

const Gallery = ({ initialData }: { initialData?: GalleryItem[] }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const getGalleryMedia = useServerFn(getGalleryMediaFn);

  const { data: media } = useQuery({
    queryKey: ['gallery-media'],
    queryFn: () => getGalleryMedia(),
    initialData,
    staleTime: 5 * 60 * 1000,
  });

  const filtered = media?.filter(item => activeTab === 'all' || item.folder === activeTab) || [];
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

      <section className="py-4">
        <div className="container mx-auto px-4">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-secondary">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Gallery</span>
          </nav>

          <div className="text-center mb-10">
            <p className="text-secondary font-medium tracking-widest text-sm mb-2 uppercase">Our Work</p>
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Our Sofa Gallery - See Our Craftsmanship</h1>
          </div>

          {/* Filter Tabs */}
          <div className="flex justify-center mb-10">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-wrap h-auto gap-1">
                {filterTabs.map(t => (
                  <TabsTrigger key={t.value} value={t.value} className="text-xs sm:text-sm">{t.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {filtered.length > 0 ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {filtered.map((item, idx) => (
                <div
                  key={item.id}
                  className="break-inside-avoid rounded-lg overflow-hidden cursor-pointer group relative"
                  onClick={() => setLightboxIndex(idx)}
                >
                  <img
                    src={item.url}
                    alt={
                      item.alt_text ||
                      `HOMSOFADECOR ${(item.folder || 'sofa').replace(/-/g, ' ')} craftsmanship - Bengaluru furniture project ${idx + 1}`
                    }
                    className="w-full transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/30 transition-colors duration-300 flex items-center justify-center">
                    <span className="text-primary-foreground font-medium opacity-0 group-hover:opacity-100 transition-opacity">View</span>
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
              <img
                src={filtered[lightboxIndex].url}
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
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 hover:bg-background"
                  >
                    <ChevronLeft className="h-6 w-6 text-foreground" />
                  </button>
                  <button
                    aria-label="Next image"
                    onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % filtered.length); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-background/80 rounded-full p-2 hover:bg-background"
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
