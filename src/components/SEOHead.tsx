import { Helmet } from '@/lib/helmet-compat';
import { plainDashes } from '@/lib/plain-punctuation';

const BASE_URL = 'https://homsofadecor.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.jpg`;
const SITE_NAME = 'HOMSOFADECOR';

// Normalize a canonical path: strip query/hash, collapse duplicate slashes,
// remove trailing slash (except for root "/").
const normalizePath = (p: string): string => {
  if (!p) return '/';
  let path = p.split('?')[0].split('#')[0];
  if (!path.startsWith('/')) path = '/' + path;
  path = path.replace(/\/{2,}/g, '/');
  if (path.length > 1 && path.endsWith('/')) path = path.replace(/\/+$/, '');
  return path;
};

const absoluteUrl = (value?: string): string => {
  if (!value) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('//')) return `https:${value}`;
  return `${BASE_URL}${value.startsWith('/') ? value : `/${value}`}`;
};

interface SEOHeadProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: string;
  noIndex?: boolean;
  children?: React.ReactNode;
}

const SEOHead = ({
  title: rawTitle,
  description: rawDescription,
  keywords: rawKeywords,
  canonicalPath,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  noIndex = false,
  children,
}: SEOHeadProps) => {
  // Safety net for database-sourced text (see plain-punctuation.ts): no em or
  // en dashes in the title, description or Open Graph/Twitter tags.
  const title = plainDashes(rawTitle);
  const description = plainDashes(rawDescription);
  const keywords = plainDashes(rawKeywords);
  const canonicalUrl = canonicalPath
    ? `${BASE_URL}${normalizePath(canonicalPath)}`
    : undefined;
  const resolvedOgImage = absoluteUrl(ogImage);

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Robots */}
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />

      {/* Author & Geo */}
      <meta name="author" content={SITE_NAME} />
      <meta name="geo.region" content="IN-KA" />
      <meta name="geo.placename" content="Bengaluru" />

      {/* Open Graph */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={resolvedOgImage} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={SITE_NAME} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={resolvedOgImage} />

      {children}
    </Helmet>
  );
};

export default SEOHead;
