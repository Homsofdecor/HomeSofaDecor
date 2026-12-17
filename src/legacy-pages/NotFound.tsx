import SEOHead from '@/components/SEOHead';
import { useLocation } from "@/lib/router-compat";
import { useEffect } from "react";
import { useServerFn } from '@/lib/use-server-fn';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import OptimizedImage from '@/components/OptimizedImage';
import { logClientIssueFn } from '@/lib/next-actions';
import { PHONE_PRIMARY_WA } from '@/config/business';

const NotFound = () => {
  const location = useLocation();
  const logClientIssue = useServerFn(logClientIssueFn);

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
    logClientIssue({
      data: {
        kind: 'not_found',
        path: location.pathname,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined,
      },
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  return (
    <>
      <SEOHead title="Page Not Found - HOMSOFADECOR" description="The page you're looking for doesn't exist." noIndex />
      <div data-not-found className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center max-w-md px-4">
          <OptimizedImage src={PLACEHOLDER_IMAGES.notFound} fallback={PLACEHOLDER_IMAGES.productDefault} alt="Page not found" className="w-48 h-48 object-cover rounded-full mx-auto mb-6 opacity-60" />
          <h1 className="mb-4 font-heading text-6xl font-bold text-foreground">404</h1>
          <p className="mb-6 text-xl text-muted-foreground">Oops! This page doesn't exist.</p>
          <p className="mb-8 text-sm text-muted-foreground">The page you're looking for may have been moved or deleted. Try one of these instead:</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild><Link to="/">Go to Home</Link></Button>
            <Button asChild variant="outline"><Link to="/products">Browse Products</Link></Button>
            <Button asChild variant="outline"><Link to="/contact">Contact Us</Link></Button>
          </div>
          <a
            href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%20can't%20find%20what%20I'm%20looking%20for%20on%20your%20website.`}
            target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-6 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Can't find what you're looking for? Ask us on WhatsApp →
          </a>
        </div>
      </div>
    </>
  );
};

export default NotFound;
