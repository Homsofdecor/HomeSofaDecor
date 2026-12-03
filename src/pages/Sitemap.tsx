import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const services = [
  { slug: 'custom-sofa-manufacturing', name: 'Custom Sofa Manufacturing' },
  { slug: 'sofa-upholstery', name: 'Sofa Upholstery' },
  { slug: 'commercial-upholstery', name: 'Commercial Upholstery' },
  { slug: 'interior-work', name: 'Interior Work' },
  { slug: 'car-seat-upholstery', name: 'Car Seat Upholstery' },
];

const Sitemap = () => {
  const { data: categories } = useQuery({
    queryKey: ['sitemap-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('name, slug').eq('is_active', true).order('display_order');
      return data || [];
    },
  });

  return (
    <>
      <SEOHead title="Sitemap | HOMSOFADECOR" description="Browse the complete HOMSOFADECOR sitemap. Find links to all our pages, product categories, and services." canonicalPath="/sitemap" />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Sitemap', url: '/sitemap' }]} />

      <section className="py-4">
        <div className="container mx-auto px-4">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-secondary">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Sitemap</span>
          </nav>

          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-10">Sitemap</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 max-w-5xl">
            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Main Pages</h2>
              <ul className="space-y-2">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/products', label: 'Products' },
                  { to: '/services', label: 'Services' },
                  { to: '/gallery', label: 'Gallery' },
                  { to: '/blog', label: 'Blog' },
                  { to: '/about-homsofadecor', label: 'About Us' },
                  { to: '/contact', label: 'Contact' },
                  { to: '/cart', label: 'Cart' },
                ].map(p => (
                  <li key={p.to}><Link to={p.to} className="text-muted-foreground hover:text-secondary">{p.label}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Our Services</h2>
              <ul className="space-y-2">
                {services.map(s => (
                  <li key={s.slug}><Link to={`/services/${s.slug}`} className="text-muted-foreground hover:text-secondary">{s.name}</Link></li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Product Categories</h2>
              <ul className="space-y-2">
                {categories?.map(c => (
                  <li key={c.slug}><Link to={`/category/${c.slug}`} className="text-muted-foreground hover:text-secondary">{c.name}</Link></li>
                ))}
                {(!categories || categories.length === 0) && (
                  <li className="text-muted-foreground text-sm">Loading...</li>
                )}
              </ul>
            </div>

            <div>
              <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Legal & Info</h2>
              <ul className="space-y-2">
                {[
                  { to: '/privacy-policy', label: 'Privacy Policy' },
                  { to: '/terms', label: 'Terms & Conditions' },
                  { to: '/sitemap', label: 'Sitemap' },
                ].map(p => (
                  <li key={p.to}><Link to={p.to} className="text-muted-foreground hover:text-secondary">{p.label}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Sitemap;
