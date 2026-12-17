import { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from '@/lib/router-compat';
import SEOHead from '@/components/SEOHead';
import Breadcrumbs, { Crumb } from '@/components/Breadcrumbs';
import FaqSection, { FaqItem } from '@/components/FaqSection';
import ProductCard from '@/components/ProductCard';
import CTAStrip from './CTAStrip';
import ComparisonTable from './ComparisonTable';
import {
  BreadcrumbSchema,
  CollectionPageSchema,
  FurnitureStoreSchema,
  ServiceSchema,
} from '@/components/SchemaMarkup';

export interface LandingSection {
  /** Question-style H2 */
  heading: string;
  /** Paragraphs (string[]) or arbitrary JSX */
  body: ReactNode;
}

export interface LandingTable {
  caption?: string;
  headers: string[];
  rows: (string | number | ReactNode)[][];
}

export interface LandingPageData {
  /** Canonical path, e.g. /sofa-sets-bengaluru */
  path: string;
  /** <title>, 50-60 chars */
  metaTitle: string;
  /** <meta description>, 120-160 chars */
  metaDescription: string;
  /** Keyword */
  keywords?: string;
  /** Visible breadcrumb trail (excluding Home which is added automatically) */
  breadcrumbs: { name: string }[];
  /** Question-style or direct H1 */
  h1: string;
  /** ~40-word standalone definition shown directly under H1 */
  definition: string;
  /** Eyebrow tag above H1, e.g. "Sofa Sets · Bengaluru" */
  eyebrow?: string;
  /** Question-style H2 sections */
  sections: LandingSection[];
  /** Optional comparison/spec/price table */
  table?: LandingTable;
  /** Where in the sections array to insert the table (default: after first section) */
  tableInsertAfter?: number;
  /** FAQ list (rendered with FAQPage JSON-LD) */
  faqs: FaqItem[];
  /** Schema type: CollectionPage (category pages) or Service (service pages) */
  schemaType?: 'collection' | 'service';
  /** Emit the FurnitureStore (local business) JSON-LD block on this page */
  showStoreSchema?: boolean;
  /** Custom WhatsApp pre-filled message */
  whatsappMessage?: string;
  /** Optional related-links block at the bottom */
  relatedLinks?: { label: string; href: string }[];
  /**
   * Slug of the matching shop category (e.g. 'l-shape-sofas').
   * When set, the page renders a prominent CTA linking to /category/<slug>
   * and a "Featured products" section showing up to 4 items from that category.
   */
  categorySlug?: string;
  /** Anchor label for the category link. Defaults to "Shop the full collection". */
  categoryLinkLabel?: string;
}

const LandingPageLayout = ({ data }: { data: LandingPageData }) => {
  const { data: featured } = useQuery({
    queryKey: ['landing-featured', data.categorySlug],
    queryFn: async () => {
      if (!data.categorySlug) return [];
      const { data: cat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', data.categorySlug)
        .maybeSingle();
      if (!cat?.id) return [];
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', cat.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(4);
      return products || [];
    },
    enabled: !!data.categorySlug,
  });

  const breadcrumbItems: Crumb[] = [
    { name: 'Home', href: '/' },
    ...data.breadcrumbs.map((b, i, arr) => ({
      name: b.name,
      // last item has no href
      href: i === arr.length - 1 ? undefined : '/',
    })),
  ];
  const breadcrumbSchemaItems = [
    { name: 'Home', url: '/' },
    ...data.breadcrumbs.map((b, i, arr) => ({
      name: b.name,
      url: i === arr.length - 1 ? data.path : '/',
    })),
  ];

  const tableInsertAfter = data.tableInsertAfter ?? 0;

  return (
    <>
      <SEOHead
        title={data.metaTitle}
        description={data.metaDescription}
        keywords={data.keywords}
        canonicalPath={data.path}
      />
      <BreadcrumbSchema items={breadcrumbSchemaItems} />
      {data.showStoreSchema && <FurnitureStoreSchema />}
      {data.schemaType === 'service' ? (
        <ServiceSchema name={data.h1} description={data.definition} />
      ) : (
        <CollectionPageSchema name={data.h1} description={data.definition} url={data.path} />
      )}

      {/* Hero */}
      <section className="relative overflow-hidden bg-[hsl(36_28%_95%)] border-b border-border/70">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-56 w-56 rounded-full bg-primary/5 blur-3xl" aria-hidden="true" />
        <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl relative">
          <Breadcrumbs items={breadcrumbItems} className="mb-6" />
          <div className="max-w-3xl">
            {data.eyebrow && (
              <span className="inline-flex items-center gap-3 text-secondary font-semibold tracking-[0.22em] text-[11px] uppercase mb-3.5">
                <span className="h-px w-7 bg-secondary/60" aria-hidden="true" />
                {data.eyebrow}
              </span>
            )}
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold text-foreground leading-[1.08] mb-5 text-balance">
              {data.h1}
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl">
              {data.definition}
            </p>
          </div>
        </div>
      </section>

      {/* Body */}
      <article className="container mx-auto px-4 py-10 md:py-16 max-w-4xl">
        <div className="prose prose-neutral dark:prose-invert max-w-none prose-headings:font-heading prose-headings:font-semibold prose-headings:tracking-tight prose-headings:text-foreground prose-h2:text-2xl md:prose-h2:text-[32px] prose-h2:mt-12 prose-h2:mb-4 prose-h2:pb-3 prose-h2:border-b prose-h2:border-border/70 prose-h3:text-xl prose-h3:font-semibold prose-p:text-[15px] md:prose-p:text-base prose-p:leading-8 prose-p:text-muted-foreground prose-li:text-muted-foreground prose-li:my-1.5 prose-strong:text-foreground prose-a:text-secondary prose-a:font-medium prose-a:no-underline hover:prose-a:underline prose-table:text-sm">
          {data.categorySlug && (
            <div className="not-prose mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-2xl border border-secondary/25 bg-secondary/5 px-5 py-4">
              <p className="text-sm text-muted-foreground">Ready to shop?</p>
              <Link
                to={`/category/${data.categorySlug}`}
                className="text-base font-semibold text-secondary hover:underline underline-offset-4"
              >
                {data.categoryLinkLabel || `Browse the full ${data.breadcrumbs[data.breadcrumbs.length - 1]?.name || 'collection'} →`}
              </Link>
            </div>
          )}
          {data.sections.map((s, i) => (
            <div key={i}>
              <h2>{s.heading}</h2>
              <div className="text-muted-foreground">{s.body}</div>
              {data.table && i === tableInsertAfter && (
                <ComparisonTable {...data.table} />
              )}
              {i === Math.floor(data.sections.length / 2) - 1 && (
                <div className="not-prose">
                  <CTAStrip variant="mid" whatsappMessage={data.whatsappMessage} />
                </div>
              )}
            </div>
          ))}

          {/* Featured products from the matching category */}
          {featured && featured.length > 0 && (
            <div className="not-prose mt-14">
              <h2 className="font-heading text-2xl md:text-3xl font-semibold text-foreground mb-2">
                Featured {data.breadcrumbs[data.breadcrumbs.length - 1]?.name || 'products'}
              </h2>
              <p className="text-muted-foreground mb-6">
                Hand-picked pieces from our current collection.{' '}
                {data.categorySlug && (
                  <Link to={`/category/${data.categorySlug}`} className="text-secondary font-medium hover:underline">
                    See all {data.breadcrumbs[data.breadcrumbs.length - 1]?.name?.toLowerCase() || 'products'} →
                  </Link>
                )}
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {featured.map((p: any) => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}

          {/* Related links */}
          {data.relatedLinks && data.relatedLinks.length > 0 && (
            <div className="not-prose mt-12 p-6 rounded-2xl bg-muted/50 border border-border/70">
              <h3 className="font-heading text-xl font-semibold mb-4 text-foreground">Explore more</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                {data.relatedLinks.map((l, i) => (
                  <li key={i}>
                    <a href={l.href} className="inline-flex items-start gap-1.5 text-secondary font-medium hover:underline underline-offset-4">→ {l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </article>

      {/* FAQ + schema */}
      <FaqSection faqs={data.faqs} className="bg-muted/30" />

      {/* End CTA */}
      <div className="container mx-auto px-4 max-w-4xl pb-16 md:pb-20">
        <CTAStrip variant="end" whatsappMessage={data.whatsappMessage} />
      </div>
    </>
  );
};

export default LandingPageLayout;