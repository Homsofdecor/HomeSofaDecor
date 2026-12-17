import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, ArticleSchema } from '@/components/SchemaMarkup';
import { useParams, Link } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Home, Clock, Share2, Copy, Check } from 'lucide-react';
import { format } from 'date-fns';
import { sanitizeHtml } from '@/lib/sanitize-html';
import BlogSidebar from '@/components/BlogSidebar';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';
import { getRelatedLinks } from '@/lib/blog-related-links';
import { useState } from 'react';
import { plainDashes } from '@/lib/plain-punctuation';

const BlogPost = ({ post: postFromLoader }: { post?: any } = {}) => {
  const { slug } = useParams();
  const [copied, setCopied] = useState(false);

  const { data: fetchedPost, isLoading: isFetching } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data } = await supabase.from('blog_posts').select('*').eq('slug', slug!).eq('is_published', true).single();
      return data;
    },
    enabled: !postFromLoader && !!slug,
  });

  const post = postFromLoader ?? fetchedPost;
  const isLoading = !postFromLoader && isFetching;

  const { data: relatedPosts } = useQuery({
    queryKey: ['related-posts', post?.category, post?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id, title, slug, featured_image, published_at, excerpt')
        .eq('is_published', true)
        .eq('category', post!.category!)
        .neq('id', post!.id)
        .order('published_at', { ascending: false })
        .limit(3);
      return data || [];
    },
    enabled: !!post?.category && !!post?.id,
  });

  const getReadingTime = (content: string) => {
    const words = content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 200));
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = post?.title || '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Loading...</div>;
  if (!post) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">Post not found.</div>;

  const readingTime = post.content ? getReadingTime(post.content) : 1;
  const sanitizedContent = post.content
    ? sanitizeHtml(plainDashes(post.content))
        .replace(/<h1(\b[^>]*)>/gi, '<h2$1>')
        .replace(/<\/h1>/gi, '</h2>')
    : '';
  const rawDescription = plainDashes(post.meta_description || post.excerpt || post.title).replace(/\s+/g, ' ').trim();
  const metaDescription =
    rawDescription.length <= 155
      ? rawDescription
      : `${rawDescription.slice(0, 154).slice(0, rawDescription.slice(0, 154).lastIndexOf(' ') > 80 ? rawDescription.slice(0, 154).lastIndexOf(' ') : 154).trim()}…`;
  const cleanTitle = plainDashes(post.meta_title || post.title)
    .replace(/\s*\|\s*homsofadecor(\s+blog)?$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  const maxBlogTitle = cleanTitle.includes('&') ? 56 : 60;
  const withBrandTitle = `${cleanTitle} | HOMSOFADECOR`;
  const seoTitle =
    withBrandTitle.length <= maxBlogTitle
      ? withBrandTitle
      : cleanTitle.length <= maxBlogTitle
        ? cleanTitle
        : `${cleanTitle.slice(0, maxBlogTitle - 1).slice(0, cleanTitle.slice(0, maxBlogTitle - 1).lastIndexOf(' ') > 35 ? cleanTitle.slice(0, maxBlogTitle - 1).lastIndexOf(' ') : maxBlogTitle - 1).trim()}…`;

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={metaDescription}
        keywords={post.meta_keywords || undefined}
        canonicalPath={`/blog/${post.slug}`}
        ogImage={post.featured_image || undefined}
        ogType="article"
      />
      <ArticleSchema
        headline={post.title}
        author={post.author_name || 'Shoaib Khan'}
        datePublished={post.published_at}
        dateModified={post.updated_at}
        image={post.featured_image}
        description={metaDescription}
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Blog', url: '/blog' }, { name: post.title, url: `/blog/${post.slug}` }]} />

      <article className="py-12">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-foreground"><Home className="h-4 w-4" /></Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-foreground">Blog</Link>
            <span>/</span>
            <span className="text-foreground line-clamp-1">{post.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-10">
            {/* Main Content */}
            <div>
              <Button asChild variant="ghost" className="mb-6 -ml-4">
                <Link to="/blog"><ArrowLeft className="mr-2 h-4 w-4" /> All Posts</Link>
              </Button>

              {post.featured_image && (
                <OptimizedImage
                  src={post.featured_image}
                  fallback={PLACEHOLDER_IMAGES.blogDefault}
                  alt={post.title}
                  className="w-full rounded-lg mb-8 aspect-video object-cover"
                />
              )}

              <div className="mb-8">
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  {post.category && <Badge variant="secondary">{post.category}</Badge>}
                  <span className="flex items-center gap-1 text-sm text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {readingTime} min read</span>
                </div>
                <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">{post.title}</h1>
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">{post.author_name}</p>
                    <p className="text-xs text-muted-foreground">{post.published_at ? format(new Date(post.published_at), 'MMMM d, yyyy') : ''}</p>
                  </div>
                </div>
              </div>

              {/* Content */}
              {sanitizedContent && (
                <div className="prose prose-lg max-w-none text-foreground prose-headings:font-heading prose-headings:text-foreground prose-a:text-secondary" dangerouslySetInnerHTML={{ __html: sanitizedContent }} />
              )}

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-border">
                  {post.tags.map((tag: string) => <Badge key={tag} variant="outline">{tag}</Badge>)}
                </div>
              )}

              {/* Share */}
              <div className="flex items-center gap-3 mt-8 pt-6 border-t border-border">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground mr-2">Share:</span>
                <a href={`https://wa.me/?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground">WhatsApp</a>
                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground">Facebook</a>
                <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground">Twitter</a>
                <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-sm text-muted-foreground hover:text-foreground">LinkedIn</a>
                <button onClick={handleCopyLink} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  {copied ? <><Check className="h-3.5 w-3.5" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> Copy Link</>}
                </button>
              </div>

              {/* Author */}
              <div className="border-t border-border mt-8 pt-8">
                <p className="font-heading font-semibold text-foreground">{post.author_name}</p>
                <p className="text-sm text-muted-foreground mt-1">{post.author_bio}</p>
              </div>

              {/* Related shop categories & guides - matched to this post's own
                  tags (see src/lib/blog-related-links.ts) rather than the
                  same 4 L-shape/recliner links on every one of the 196 posts. */}
              <div className="border-t border-border mt-8 pt-8">
                <h2 className="font-heading text-xl font-bold text-foreground mb-4">Shop related to this article</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {getRelatedLinks(post.tags).map(link => (
                    <li key={link.href}>
                      <Link to={link.href} className="text-secondary hover:underline font-medium">
                        → {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related Posts */}
              {relatedPosts && relatedPosts.length > 0 && (
                <div className="mt-12">
                  <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Related Posts</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {relatedPosts.map(rp => (
                      <Link key={rp.id} to={`/blog/${rp.slug}`}>
                        <Card className="group overflow-hidden hover:shadow-lg transition-all h-full">
                          {rp.featured_image && (
                            <div className="aspect-video overflow-hidden">
                              <OptimizedImage
                                src={rp.featured_image}
                                fallback={PLACEHOLDER_IMAGES.blogDefault}
                                alt={rp.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>
                          )}
                          <CardContent className="p-4">
                            <h3 className="font-heading font-semibold text-foreground line-clamp-2 group-hover:text-secondary transition-colors">{rp.title}</h3>
                            {rp.published_at && <p className="text-xs text-muted-foreground mt-2">{format(new Date(rp.published_at), 'MMM d, yyyy')}</p>}
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <BlogSidebar />
          </div>
        </div>
      </article>
    </>
  );
};

export default BlogPost;
