import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
import { Link, useSearchParams } from '@/lib/router-compat';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Home } from 'lucide-react';
import BlogSidebar from '@/components/BlogSidebar';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { useState } from 'react';
import { plainDashes } from '@/lib/plain-punctuation';

const POSTS_PER_PAGE = 6;

// Windowed page-number list: always 1, the last page, and a small band around
// the current page, with '…' for any gap. Caps the row at a handful of
// buttons regardless of how many pages exist. Without this, the pagination
// rendered one <Button> per page in a single unwrapped flex row - harmless
// early on, but the blog now runs ~28 pages (167+ posts) and was rendering
// all 28 in one row with no wrap and no scroll container, forcing the entire
// page ~180px wider than the viewport on mobile.
function getPageWindow(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 1) return [1];
  const delta = 1;
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  const pages: (number | 'ellipsis')[] = [1];
  if (left > 2) pages.push('ellipsis');
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);

  return pages;
}

interface BlogPostsResult {
  posts: Database['public']['Tables']['blog_posts']['Row'][];
  total: number;
}

interface BlogProps {
  /** Server-loaded page-1/no-filter result, from the route's loader. Only
   *  used to seed react-query's cache when the current view matches exactly
   *  what it represents - see the isDefaultView guard below. */
  initialData?: BlogPostsResult;
}

const Blog = ({ initialData }: BlogProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1');
  const categoryFilter = searchParams.get('category') || '';
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');

  // The loader only ever fetches page 1 with no category/search filter, so
  // its data must only seed the cache for that exact query. Any other view
  // (pagination, a category filter, a search) falls through to the normal
  // client fetch below, unchanged from before this fix.
  const isDefaultView = page === 1 && !categoryFilter && !searchQuery;

  const { data, isLoading } = useQuery({
    queryKey: ['blog-posts', page, categoryFilter, searchQuery],
    queryFn: async () => {
      let query = supabase
        .from('blog_posts')
        .select('*', { count: 'exact' })
        .eq('is_published', true)
        .order('published_at', { ascending: false });

      if (categoryFilter) query = query.eq('category', categoryFilter);
      if (searchQuery) query = query.ilike('title', `%${searchQuery}%`);

      const from = (page - 1) * POSTS_PER_PAGE;
      query = query.range(from, from + POSTS_PER_PAGE - 1);

      const { data: posts, count } = await query;
      return { posts: posts || [], total: count || 0 };
    },
    initialData: isDefaultView ? initialData : undefined,
  });

  const totalPages = Math.ceil((data?.total || 0) / POSTS_PER_PAGE);

  const handleSearch = (q: string) => {
    setSearchQuery(q);
    setSearchParams(prev => {
      if (q) prev.set('q', q); else prev.delete('q');
      prev.delete('page');
      return prev;
    });
  };

  const goToPage = (p: number) => {
    setSearchParams(prev => { prev.set('page', String(p)); return prev; });
    window.scrollTo(0, 0);
  };

  return (
    <>
      <SEOHead
        title="Sofa Buying Guides & Care Tips | HomSofaDecor Blog"
        description="Expert sofa guides from Bangalore's custom sofa makers - fabrics, dimensions, care, styling & pricing tips for Indian homes."
        keywords="sofa buying guide india, best sofa fabric, sofa care tips, sofa design blog bangalore"
        canonicalPath="/blog"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Blog', url: '/blog' }]} />

      <section className="py-12">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-foreground"><Home className="h-4 w-4" /></Link>
            <span>/</span>
            <span className="text-foreground">Blog</span>
          </nav>

          <div className="text-center mb-12">
            <p className="font-semibold tracking-[0.22em] text-[11px] uppercase mb-2.5 text-secondary">Our Blog</p>
            <h1 className="font-heading text-3xl md:text-[42px] font-semibold leading-tight text-foreground text-balance">Sofa Buying Guides, Interior Tips &amp; More</h1>
            <span className="mx-auto mt-4 block h-px w-12 bg-secondary/60" aria-hidden="true" />
          </div>

          {categoryFilter && (
            <div className="flex items-center gap-2 mb-6">
              <span className="text-sm text-muted-foreground">Filtered by:</span>
              <Badge variant="secondary">{categoryFilter}</Badge>
              <Button variant="ghost" size="sm" onClick={() => setSearchParams(prev => { prev.delete('category'); return prev; })}>Clear</Button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10">
            {/* Main Content */}
            {/* min-w-0 overrides the grid item's default min-width:auto. Without
                it, this column refuses to shrink below the intrinsic width of
                its content (the 2-up post grid + card images), so the 1fr
                track expands past its assigned space and the whole row -
                including the sidebar - blows out past the viewport. */}
            <div className="min-w-0">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-0"><div className="aspect-video bg-muted animate-pulse" /><div className="p-6 space-y-2"><div className="h-4 bg-muted rounded animate-pulse" /><div className="h-4 w-3/4 bg-muted rounded animate-pulse" /></div></CardContent></Card>
                  ))}
                </div>
              ) : data && data.posts.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {data.posts.map(post => (
                      <Card key={post.id} className="group overflow-hidden rounded-2xl border-border/70 shadow-none hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-26px_rgba(24,46,36,0.4)] transition-all duration-300 h-full">
                        <Link to={`/blog/${post.slug}`}>
                          <div className="aspect-video overflow-hidden">
                            <OptimizedImage
                              src={post.featured_image || PLACEHOLDER_IMAGES.blogDefault}
                              fallback={PLACEHOLDER_IMAGES.blogDefault}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-700 ease-out"
                              loading="lazy"
                            />
                          </div>
                          <CardContent className="p-6">
                            <div className="flex items-center gap-2 mb-2">
                              {post.category && <Badge variant="secondary" className="text-[10px] uppercase tracking-wider font-semibold">{post.category}</Badge>}
                              {post.published_at && <span className="text-xs text-muted-foreground">{format(new Date(post.published_at), 'MMM d, yyyy')}</span>}
                            </div>
                            <h2 className="font-heading text-xl font-semibold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">{post.title}</h2>
                            {post.excerpt && <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-3">{plainDashes(post.excerpt)}</p>}
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">{post.author_name}</span>
                              <span className="text-sm font-semibold text-secondary">Read More →</span>
                            </div>
                          </CardContent>
                        </Link>
                      </Card>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center flex-wrap gap-2 mt-10">
                      <Button variant="outline" size="icon" className="rounded-full" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      {getPageWindow(page, totalPages).map((p, i) =>
                        p === 'ellipsis' ? (
                          <span key={`ellipsis-${i}`} className="px-1 text-muted-foreground select-none">…</span>
                        ) : (
                          <Button key={p} variant={p === page ? 'default' : 'outline'} size="icon" className="rounded-full" onClick={() => goToPage(p)}>
                            {p}
                          </Button>
                        )
                      )}
                      <Button variant="outline" size="icon" className="rounded-full" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-center text-muted-foreground py-20">No blog posts found. Check back soon!</p>
              )}
            </div>

            {/* Sidebar */}
            <BlogSidebar onSearch={handleSearch} searchQuery={searchQuery} />
          </div>
        </div>
      </section>
    </>
  );
};

export default Blog;
