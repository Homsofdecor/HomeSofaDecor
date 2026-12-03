import { useEffect } from 'react';
import { useLocation, useNavigate } from '@/lib/router-compat';

/**
 * Best-effort client-side URL canonicalization.
 *
 * Lovable static hosting cannot issue real 301 redirects, so this runs
 * client-side after the SPA boots to normalize:
 *   - uppercase paths        -> lowercase
 *   - trailing slashes       -> stripped (except "/")
 *   - "%20" or spaces        -> hyphens
 *   - duplicate slashes      -> collapsed
 *
 * Uses `navigate(..., { replace: true })` so the address bar shows the
 * canonical URL and history stays clean. True HTTP 301s require moving
 * to a host that supports redirect rules.
 */
const UrlNormalizer = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const { pathname, search, hash } = location;
    if (!pathname) return;

    let next = pathname;

    // Never touch admin, api, or asset paths.
    if (next.startsWith('/admin') || next.startsWith('/__l5e') || next.startsWith('/api')) {
      return;
    }

    // 1. Lowercase
    if (next !== next.toLowerCase()) next = next.toLowerCase();
    // 2. Spaces / %20 -> hyphen (decoded pathname already has spaces as spaces)
    if (next.includes(' ') || next.includes('%20')) {
      next = next.replace(/%20/g, '-').replace(/\s+/g, '-');
    }
    // 3. Collapse duplicate slashes
    next = next.replace(/\/{2,}/g, '/');
    // 4. Strip trailing slash (except root)
    if (next.length > 1 && next.endsWith('/')) next = next.replace(/\/+$/, '');

    if (next !== pathname) {
      navigate(`${next}${search}${hash}`, { replace: true });
    }
  }, [location, navigate]);

  return null;
};

export default UrlNormalizer;