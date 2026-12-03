import { Outlet, useLocation } from '@/lib/router-compat';
import { lazy, Suspense, useEffect, useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import ScriptInjector from '@/components/ScriptInjector';
import InstallPrompt from '@/components/InstallPrompt';

const FloatingEnquiry = lazy(() => import('@/components/FloatingEnquiry'));

// Dedicated ad-traffic landing pages skip the site nav on purpose - every
// exit from the page should be the page's own CTA, not a way back into the
// full site.
const NO_HEADER_PATHS = new Set(['/custom-sofa-quote']);

// A second floating WhatsApp button used to render at the same time as
// FloatingEnquiry (bottom-left vs bottom-right) - two floating contact
// controls competing for attention, plus both sat at the same height as
// ProductDetail's mobile sticky purchase bar, overlapping it. FloatingEnquiry
// already offers a WhatsApp link inside its own panel, so nothing is lost by
// having one control instead of two; it just lifts clear of the sticky bar
// on product pages instead.
const PRODUCT_DETAIL_PATH = /^\/products\/[^/]+$/;

const PublicLayout = () => {
  const [showFloats, setShowFloats] = useState(false);
  const { pathname } = useLocation();
  const hideHeader = NO_HEADER_PATHS.has(pathname);
  const liftForStickyBar = PRODUCT_DETAIL_PATH.test(pathname);
  useEffect(() => {
    const w = window as any;
    const idle = w.requestIdleCallback || ((cb: any) => setTimeout(cb, 1500));
    const handle = idle(() => setShowFloats(true));
    return () => {
      if (w.cancelIdleCallback && typeof handle === 'number') w.cancelIdleCallback(handle);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <ScriptInjector />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:bg-background focus:text-foreground focus:px-4 focus:py-2 focus:rounded focus:shadow-lg">
        Skip to main content
      </a>
      {!hideHeader && <Header />}
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {showFloats && (
        <Suspense fallback={null}>
          <FloatingEnquiry liftForStickyBar={liftForStickyBar} />
        </Suspense>
      )}
      <InstallPrompt />
    </div>
  );
};

export default PublicLayout;
