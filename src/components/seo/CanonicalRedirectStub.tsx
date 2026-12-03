import { useEffect } from 'react';
import { Link, useNavigate } from '@/lib/router-compat';
import SEOHead from '@/components/SEOHead';

interface Props {
  /** URL path of the canonical destination - where crawlers should attribute ranking. */
  canonicalPath: string;
  /** Visible H1 (kept for the ~150ms before redirect and for no-JS/crawler paint). */
  heading: string;
  /** One-paragraph body copy so prerendered HTML isn't empty. */
  body: string;
  /** Anchor text for the manual continue link. */
  linkLabel: string;
  /** Meta title / description for the stub itself (kept short - noindex anyway). */
  metaTitle: string;
  metaDescription: string;
  /** Delay before client-side navigation. Keep low so users don't linger. */
  delayMs?: number;
}

/**
 * Tiny page rendered at alias URLs that should consolidate into a canonical
 * page. Emits a canonical pointing at `canonicalPath`, shows real HTML for
 * crawlers, then client-side navigates. Lovable hosting can't do server-side
 * 301s, so this is the canonical-consolidation pattern for SPA routes.
 *
 * Deliberately does NOT set noindex. Google ignores rel=canonical on a
 * noindexed page, so combining the two silently defeats the consolidation this
 * component exists to perform - the alias drops out of the index without
 * passing anything to its destination. The canonical alone is the correct and
 * sufficient signal.
 */
const CanonicalRedirectStub = ({
  canonicalPath,
  heading,
  body,
  linkLabel,
  metaTitle,
  metaDescription,
  delayMs = 150,
}: Props) => {
  const navigate = useNavigate();
  useEffect(() => {
    // Skip the client-side redirect when the prerender crawler is capturing
    // this alias - we want its snapshot to contain the stub HTML (with the
    // canonical + noindex tags), not the destination page.
    if (typeof navigator !== 'undefined' && /HomsofadecorPrerender/i.test(navigator.userAgent)) {
      return;
    }
    const t = setTimeout(() => navigate(canonicalPath, { replace: true }), delayMs);
    return () => clearTimeout(t);
  }, [navigate, canonicalPath, delayMs]);

  return (
    <>
      <SEOHead
        title={metaTitle}
        description={metaDescription}
        canonicalPath={canonicalPath}
      />
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 max-w-2xl text-center">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            {heading}
          </h1>
          <p className="text-muted-foreground mb-6 leading-relaxed">{body}</p>
          <Link
            to={canonicalPath}
            className="inline-flex items-center gap-2 rounded-lg bg-secondary px-6 py-3 text-white font-semibold hover:bg-secondary/90 transition-colors"
          >
            {linkLabel} →
          </Link>
        </div>
      </section>
    </>
  );
};

export default CanonicalRedirectStub;