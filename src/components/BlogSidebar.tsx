import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from '@/lib/router-compat';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Phone, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import { PHONE_PRIMARY_TEL } from '@/config/business';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

interface BlogSidebarProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

const BlogSidebar = ({ onSearch, searchQuery = '' }: BlogSidebarProps) => {
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const { data: categories } = useQuery({
    queryKey: ['blog-categories-sidebar'],
    queryFn: async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('category')
        .eq('is_published', true);
      const counts: Record<string, number> = {};
      data?.forEach(p => {
        if (p.category) counts[p.category] = (counts[p.category] || 0) + 1;
      });
      return Object.entries(counts).sort((a, b) => b[1] - a[1]);
    },
  });

  const { data: recentPosts } = useQuery({
    queryKey: ['blog-recent-sidebar'],
    queryFn: async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id, title, slug, published_at, featured_image')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.(localSearch);
  };

  return (
    <aside className="space-y-6">
      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="relative">
            <Input
              placeholder="Search posts..."
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              className="pr-10"
            />
            <button
              type="submit"
              aria-label="Search posts"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Search</span>
            </button>
          </form>
        </CardContent>
      </Card>

      {/* Categories */}
      {categories && categories.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-heading font-semibold text-foreground mb-3">Categories</h3>
            <ul className="space-y-2">
              {categories.map(([cat, count]) => (
                <li key={cat}>
                  <Link
                    to={`/blog?category=${encodeURIComponent(cat)}`}
                    className="flex justify-between text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span>{cat}</span>
                    <span className="bg-muted rounded-full px-2 py-0.5 text-xs">{count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Recent Posts */}
      {recentPosts && recentPosts.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-heading font-semibold text-foreground mb-3">Recent Posts</h3>
            <ul className="space-y-3">
              {recentPosts.map(post => (
                <li key={post.id}>
                  <Link to={`/blog/${post.slug}`} className="flex gap-3 group">
                    {post.featured_image && (
                      <OptimizedImage src={post.featured_image} fallback={PLACEHOLDER_IMAGES.blogDefault} alt={post.title} className="w-16 h-12 object-cover rounded flex-shrink-0" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground group-hover:text-secondary transition-colors line-clamp-2">{post.title}</p>
                      {post.published_at && <p className="text-xs text-muted-foreground mt-1">{format(new Date(post.published_at), 'MMM d, yyyy')}</p>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* CTA */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="p-6 text-center">
          <Phone className="h-8 w-8 mx-auto mb-3 opacity-80" />
          <h3 className="font-heading font-semibold text-lg mb-2">Need Help Choosing a Sofa?</h3>
          <p className="text-sm opacity-80 mb-4">Our experts are here to help you find the perfect piece.</p>
          <a href={`tel:${PHONE_PRIMARY_TEL}`} className="inline-block bg-secondary text-secondary-foreground px-4 py-2 rounded-md text-sm font-medium hover:opacity-90 transition-opacity">
            Call Us Now
          </a>
        </CardContent>
      </Card>
    </aside>
  );
};

export default BlogSidebar;
