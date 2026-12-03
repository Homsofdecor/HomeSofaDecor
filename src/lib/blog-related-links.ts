// BlogPost.tsx used to show the exact same 4 "Shop related to this article"
// links (L-shape category, L-shape guide, recliner category, price guide) on
// every one of the 196 published posts, regardless of what the post was
// actually about - a leather-sofa-care article linked to L-shape sofas. Tags
// are the only topic-specific field on blog_posts (category is "Sofa Buying
// Guide" on 189 of 196 posts, useless for this), so this matches on those.
interface RelatedLink { href: string; label: string }

interface TagRule {
  tags: string[];
  links: RelatedLink[];
}

const RULES: TagRule[] = [
  {
    tags: ['l-shape-sofa', 'l-shape', 'sectional', 'corner-sofa'],
    links: [
      { href: '/category/l-shape-sofas', label: 'Shop L-shape sofas in Bengaluru' },
      { href: '/l-shape-sofa-bengaluru', label: 'L-shape sofa buying guide' },
    ],
  },
  {
    tags: ['recliner'],
    links: [
      { href: '/category/recliner-sofas', label: 'Shop recliner sofas in Bengaluru' },
      { href: '/recliner-sofa-bengaluru', label: 'Recliner sofa buying guide' },
    ],
  },
  {
    tags: ['royal-sofa', 'traditional', 'chesterfield'],
    links: [{ href: '/category/royal-sofas', label: 'Shop Royal collection sofas' }],
  },
  {
    tags: ['wooden-sofa', 'teak', 'sheesham'],
    links: [{ href: '/wooden-sofa-bengaluru', label: 'Wooden sofa buying guide' }],
  },
  {
    tags: ['leather-sofa', 'leather', 'leatherette'],
    links: [{ href: '/category/leather-sofas', label: 'Shop leather sofas in Bengaluru' }],
  },
  {
    tags: ['custom-sofa', 'bespoke', 'customised', 'customized'],
    links: [
      { href: '/category/customised-sofas', label: 'Shop customised sofas' },
      { href: '/custom-sofa-manufacturers-bengaluru', label: 'How custom sofa manufacturing works' },
    ],
  },
  {
    tags: ['sofa-care', 'maintenance', 'cleaning', 'upholstery', 're-upholstery'],
    links: [{ href: '/services/sofa-upholstery', label: 'Sofa upholstery & re-cushioning service' }],
  },
  {
    tags: ['sofa-cum-bed', 'cumbed', 'cum-bed'],
    links: [{ href: '/sofa-cum-bed-bengaluru', label: 'Sofa cum bed buying guide' }],
  },
  {
    tags: ['fabric', 'material'],
    links: [{ href: '/category/fabric-material-sales', label: 'Browse fabric & material options' }],
  },
];

const DEFAULT_LINKS: RelatedLink[] = [
  { href: '/category/l-shape-sofas', label: 'Shop L-shape sofas in Bengaluru' },
  { href: '/l-shape-sofa-bengaluru', label: 'L-shape sofa buying guide' },
  { href: '/category/recliner-sofas', label: 'Shop recliner sofas in Bengaluru' },
  { href: '/sofa-set-price-bengaluru', label: 'Sofa set price guide for Bengaluru' },
];

const PRICE_LINK: RelatedLink = { href: '/sofa-set-price-bengaluru', label: 'Sofa set price guide for Bengaluru' };

export function getRelatedLinks(tags: string[] | null | undefined): RelatedLink[] {
  const normalizedTags = (tags || []).map(t => t.toLowerCase());
  const matched: RelatedLink[] = [];
  const seen = new Set<string>();

  for (const rule of RULES) {
    if (!rule.tags.some(t => normalizedTags.includes(t))) continue;
    for (const link of rule.links) {
      if (seen.has(link.href)) continue;
      seen.add(link.href);
      matched.push(link);
    }
  }

  // A price/cost article is useful to link to the price guide even when it
  // otherwise matched a product-type rule above.
  const isPriceTopic = normalizedTags.some(t => ['price', 'cost', 'pricing'].includes(t));
  if (isPriceTopic && !seen.has(PRICE_LINK.href) && matched.length < 4) {
    matched.push(PRICE_LINK);
  }

  if (matched.length === 0) return DEFAULT_LINKS;
  // Top up to a useful 2-4 links with defaults not already included, so a
  // narrowly-tagged post (one matched link) still shows a reasonable set.
  for (const link of DEFAULT_LINKS) {
    if (matched.length >= 4) break;
    if (!seen.has(link.href)) {
      seen.add(link.href);
      matched.push(link);
    }
  }
  return matched.slice(0, 4);
}
