import { Navigate, Link, useLocation } from '@/lib/router-compat';
import { Helmet } from '@/lib/helmet-compat';
import { useAuth } from '@/contexts/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { LayoutDashboard, Package, FolderOpen, ShoppingCart, FileText, MessageSquare, Star, Image, Settings, Code, LogOut, Menu, Bell, ChevronRight, Globe, Tag, HelpCircle, ShoppingBasket, MessageCircleQuestion, Users, Mail, Award, Send, Search } from 'lucide-react';
import { useState } from 'react';

const navGroups: { label: string; items: { to: string; icon: any; label: string }[] }[] = [
  { label: 'Overview', items: [{ to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' }] },
  { label: 'Catalog', items: [
    { to: '/admin/products', icon: Package, label: 'Products' },
    { to: '/admin/categories', icon: FolderOpen, label: 'Categories' },
    { to: '/admin/media', icon: Image, label: 'Media' },
  ]},
  { label: 'Sales', items: [
    { to: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { to: '/admin/abandoned-carts', icon: ShoppingBasket, label: 'Abandoned Carts' },
    { to: '/admin/coupons', icon: Tag, label: 'Coupons' },
    { to: '/admin/customers', icon: Users, label: 'Customers' },
    { to: '/admin/loyalty', icon: Award, label: 'Loyalty & Referrals' },
  ]},
  { label: 'Content', items: [
    { to: '/admin/blog', icon: FileText, label: 'Blog Posts' },
    { to: '/admin/testimonials', icon: Star, label: 'Testimonials' },
    { to: '/admin/reviews', icon: Star, label: 'Reviews' },
    { to: '/admin/questions', icon: MessageCircleQuestion, label: 'Q&A' },
    { to: '/admin/faqs', icon: HelpCircle, label: 'FAQs' },
  ]},
  { label: 'Marketing', items: [
    { to: '/admin/enquiries', icon: MessageSquare, label: 'Enquiries' },
    { to: '/admin/subscribers', icon: Mail, label: 'Subscribers' },
    { to: '/admin/email-templates', icon: Send, label: 'Email Templates' },
  ]},
  { label: 'System', items: [
    { to: '/admin/settings', icon: Settings, label: 'Settings' },
    { to: '/admin/scripts', icon: Code, label: 'Scripts' },
    { to: '/admin/api-info', icon: Globe, label: 'API Info' },
    { to: '/admin/search-console', icon: Search, label: 'Search Console' },
  ]},
];

const breadcrumbMap: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  products: 'Products',
  categories: 'Categories',
  orders: 'Orders',
  blog: 'Blog',
  enquiries: 'Enquiries',
  testimonials: 'Testimonials',
  media: 'Media',
  settings: 'Settings',
  scripts: 'Scripts',
  coupons: 'Coupons',
  reviews: 'Reviews',
  faqs: 'FAQs',
  'abandoned-carts': 'Abandoned Carts',
  questions: 'Q&A',
  'search-console': 'Search Console',
  new: 'New',
  edit: 'Edit',
};

const NavLinks = ({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) => (
  <nav className="space-y-4 flex-1 overflow-y-auto">
    {navGroups.map(g => (
      <div key={g.label}>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold px-3 mb-1">{g.label}</p>
        <div className="space-y-0.5">
          {g.items.map(item => (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors ${
                pathname.startsWith(item.to) ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'
              }`}
            >
              <item.icon className="h-4 w-4" />{item.label}
            </Link>
          ))}
        </div>
      </div>
    ))}
  </nav>
);

const AdminLayout = ({ children }: { children?: React.ReactNode }) => {
  const { user, loading, isAdmin, signOut } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: unreadCount } = useQuery({
    queryKey: ['unread-enquiries-count'],
    queryFn: async () => {
      const { count } = await supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('is_read', false);
      return count || 0;
    },
    refetchInterval: 60000,
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const pathParts = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathParts.map((part, i) => ({
    label: breadcrumbMap[part] || part,
    path: '/' + pathParts.slice(0, i + 1).join('/'),
    isLast: i === pathParts.length - 1,
  }));

  return (
    <div className="min-h-screen flex bg-muted/30">
      <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>
      {/* Desktop sidebar */}
      <aside className="w-64 bg-card border-r border-border p-4 hidden lg:flex flex-col">
        <Link to="/admin/dashboard" className="font-heading text-xl font-bold text-primary mb-8 block">HSD Admin</Link>
        <NavLinks pathname={location.pathname} />
        <Button variant="ghost" onClick={signOut} className="justify-start gap-3 text-muted-foreground">
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 border-b border-border bg-card px-4 flex items-center gap-3 shrink-0">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden"><Menu className="h-5 w-5" /></Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-4 flex flex-col">
              <Link to="/admin/dashboard" className="font-heading text-xl font-bold text-primary mb-8 block" onClick={() => setMobileOpen(false)}>HSD Admin</Link>
              <NavLinks pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
              <Button variant="ghost" onClick={() => { signOut(); setMobileOpen(false); }} className="justify-start gap-3 text-muted-foreground">
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </SheetContent>
          </Sheet>

          <span className="font-heading font-bold text-foreground hidden sm:block">HOMSOFADECOR Admin</span>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground hidden md:block truncate max-w-48">{user.email}</span>
          <Link to="/admin/enquiries" className="relative">
            <Bell className="h-5 w-5 text-muted-foreground" />
            {(unreadCount ?? 0) > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full h-4 min-w-4 flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </Link>
        </header>

        {/* Breadcrumbs */}
        <div className="px-6 py-2 text-sm flex items-center gap-1 text-muted-foreground border-b border-border bg-card/50">
          {breadcrumbs.map((b, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="h-3 w-3" />}
              {b.isLast ? (
                <span className="text-foreground font-medium">{b.label}</span>
              ) : (
                <Link to={b.path} className="hover:text-foreground transition-colors">{b.label}</Link>
              )}
            </span>
          ))}
        </div>

        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
