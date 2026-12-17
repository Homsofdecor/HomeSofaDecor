import { Link, useLocation, useNavigate } from '@/lib/router-compat';
import { ShoppingCart, Menu, Phone, Mail, ChevronDown, User, Package, Heart, LogOut, LogIn, Search, MapPin, ArrowRight, Home, Info, Armchair, Wrench, Images, Newspaper, MessageSquare, X, ChevronRight, type LucideIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '@/components/ui/dialog';
import SearchBar from '@/components/SearchBar';
import OptimizedImage from '@/components/OptimizedImage';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose, SheetDescription } from '@/components/ui/sheet';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ADDRESS_LINE_1, EMAIL, PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_SECONDARY, PHONE_SECONDARY_TEL } from '@/config/business';
import { cn } from '@/lib/utils';

const GOLD_ON_DARK = 'hover:text-[hsl(36_60%_74%)]';

const matchesMobileNav = (to: string, pathname: string) => {
  if (to === '/products') {
    return pathname === '/products' || pathname.startsWith('/products/') || pathname.startsWith('/category/');
  }
  if (to === '/services') {
    return pathname === '/services' || pathname.startsWith('/services/');
  }
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
};

const TickerDot = () => <span className="mx-1 h-1 w-1 shrink-0 rounded-full bg-[hsl(36_62%_68%)]/70" aria-hidden="true" />;

const TickerSequence = ({ clone = false }: { clone?: boolean }) => {
  const tabIndex = clone ? -1 : undefined;
  const itemClass = cn('inline-flex shrink-0 items-center gap-1.5 px-3.5 text-xs font-medium tracking-wide transition-colors', GOLD_ON_DARK);
  return (
    <div className="flex shrink-0 items-center" aria-hidden={clone || undefined}>
      <a href={`tel:${PHONE_PRIMARY_TEL}`} tabIndex={tabIndex} className={itemClass}>
        <Phone className="h-3.5 w-3.5 shrink-0 text-[hsl(36_62%_72%)]" aria-hidden="true" />
        <span className="whitespace-nowrap">{PHONE_PRIMARY}</span>
      </a>
      <TickerDot />
      <a href={`tel:${PHONE_SECONDARY_TEL}`} tabIndex={tabIndex} className={itemClass}>
        <Phone className="h-3.5 w-3.5 shrink-0 text-[hsl(36_62%_72%)]" aria-hidden="true" />
        <span className="whitespace-nowrap">{PHONE_SECONDARY}</span>
      </a>
      <TickerDot />
      <a href={`mailto:${EMAIL}`} tabIndex={tabIndex} className={itemClass}>
        <Mail className="h-3.5 w-3.5 shrink-0 text-[hsl(36_62%_72%)]" aria-hidden="true" />
        <span className="whitespace-nowrap">{EMAIL}</span>
      </a>
      <TickerDot />
      <span className="inline-flex shrink-0 items-center gap-1.5 px-3.5 text-xs tracking-wide text-primary-foreground/80">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[hsl(36_62%_72%)]" aria-hidden="true" />
        <span className="whitespace-nowrap">{ADDRESS_LINE_1}, Bengaluru</span>
      </span>
      <TickerDot />
      <span className="flex shrink-0 items-center gap-0.5 px-2">
        {socialLinks.map(s => (
          <a
            key={s.label}
            href={s.href}
            tabIndex={tabIndex}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.label}
            className={cn('flex h-7 w-7 items-center justify-center rounded-full transition-colors', GOLD_ON_DARK)}
          >
            {s.icon}
          </a>
        ))}
      </span>
      <TickerDot />
    </div>
  );
};

const MobileNavRow = ({
  to,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  to: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onNavigate: () => void;
}) => (
  <Link
    to={to}
    onClick={onNavigate}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'flex min-h-[52px] items-center gap-3.5 rounded-xl px-3 text-[15px] font-medium transition-colors',
      active ? 'bg-accent text-primary' : 'text-foreground/85 hover:bg-accent/60 hover:text-primary'
    )}
  >
    <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-secondary' : 'text-secondary/75')} aria-hidden="true" />
    <span className="flex-1">{label}</span>
    {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-secondary" aria-hidden="true" />}
  </Link>
);

const socialLinks = [
  { href: 'https://www.facebook.com/profile.php?id=100089919216245', label: 'Facebook', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
  )},
  { href: 'https://instagram.com/homsofadecor', label: 'Instagram', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
  )},
  { href: 'https://youtube.com/@homsofadecor', label: 'YouTube', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
  )},
  { href: 'https://www.pinterest.com/shoaibfaraz7860/?invite_code=549e455fd27340c1a8133df3fe290b2f&sender=951596733673135880', label: 'Pinterest', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12.017 24 18.635 24 24.001 18.633 24.001 12.013 24.001 5.367 18.635 0 12.017 0z"/></svg>
  )},
  { href: 'https://www.linkedin.com/in/shoaib-khan-429858317/', label: 'LinkedIn', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
  )},
  { href: 'https://x.com/ShoaibK58867369', label: 'X', icon: (
    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
  )},
];

const Header = () => {
  const { totalItems } = useCart();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sofasOpen, setSofasOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { data: categories, isLoading: categoriesLoading, isError: categoriesError } = useQuery({
    queryKey: ['nav-categories'],
    queryFn: async () => {
      const { data, error } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order');
      if (error) throw error;
      return data || [];
    },
    retry: false,
  });

  const sofaCategories = categories?.filter(c => (c.display_order ?? 0) <= 12) || [];
  const serviceCategories = categories?.filter(c => (c.display_order ?? 0) > 12) || [];

  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`));
  const navLinkClass = (to: string) =>
    cn(
      'relative whitespace-nowrap py-1.5 text-[13px] font-medium tracking-wide transition-colors',
      'after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-secondary after:transition-transform after:duration-300 hover:after:scale-x-100',
      isActive(to) ? 'text-primary after:scale-x-100' : 'text-foreground/80 hover:text-primary'
    );

  const isMobileActive = (to: string) => matchesMobileNav(to, pathname);
  const closeMobile = () => setMobileOpen(false);
  const authActive = pathname === '/auth' || pathname.startsWith('/auth/');
  const accountActive = pathname === '/account' || pathname.startsWith('/account/');

  return (
    <>
      {/* Top contact bar - scrolls away, deliberately NOT sticky */}
      <div className="relative z-40 hidden md:block bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 flex items-center justify-between gap-4 py-2 text-[11px] tracking-wide">
          <div className="flex items-center gap-5">
            <a href={`tel:${PHONE_PRIMARY_TEL}`} className={cn('flex items-center gap-1.5 transition-colors', GOLD_ON_DARK)}>
              <Phone className="h-3 w-3" aria-hidden="true" /> {PHONE_PRIMARY}
            </a>
            <a href={`tel:${PHONE_SECONDARY_TEL}`} className={cn('hidden xl:flex items-center gap-1.5 transition-colors', GOLD_ON_DARK)}>
              <Phone className="h-3 w-3" aria-hidden="true" /> {PHONE_SECONDARY}
            </a>
            <a href={`mailto:${EMAIL}`} className={cn('flex items-center gap-1.5 transition-colors', GOLD_ON_DARK)}>
              <Mail className="h-3 w-3" aria-hidden="true" /> {EMAIL}
            </a>
          </div>
          <div className="hidden lg:flex items-center gap-1.5 text-primary-foreground/75">
            <MapPin className="h-3 w-3 text-[hsl(36_55%_70%)]" aria-hidden="true" />
            <span>{ADDRESS_LINE_1}, Bengaluru</span>
          </div>
          <div className="flex items-center gap-1">
            {socialLinks.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={cn('p-1.5 rounded-full transition-colors', GOLD_ON_DARK)}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile announcement ticker - scrolls away above the sticky header */}
      <div className="relative z-40 overflow-hidden bg-primary text-primary-foreground md:hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-7 bg-gradient-to-r from-primary to-transparent" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-7 bg-gradient-to-l from-primary to-transparent" aria-hidden="true" />
        <div className="flex h-9 items-center overflow-hidden">
          <div className="flex w-max animate-marquee items-center whitespace-nowrap will-change-transform">
            <TickerSequence />
            <TickerSequence clone />
          </div>
        </div>
      </div>

      {/* Main navigation - sticky */}
      <header
        data-site-nav
        className={cn(
          'site-header sticky top-0 z-50 border-b transition-all duration-300',
          scrolled
            ? 'border-border/80 bg-background/95 shadow-[0_12px_32px_-20px_rgba(24,36,31,0.45)] backdrop-blur-md'
            : 'border-border/60 bg-background/90 backdrop-blur-md'
        )}
      >
        <div className="container mx-auto px-4 lg:px-6">
          <div className={cn('flex min-h-[64px] items-center justify-between gap-2 transition-all duration-300 sm:min-h-[72px] sm:gap-3', scrolled ? 'py-1.5' : 'py-2.5')}>
            {/* Logo - nudged left on phones for balanced header insets */}
            <Link to="/" className="group -ml-2 flex shrink-0 items-center gap-2 sm:ml-0 sm:gap-2.5" aria-label="HomSofaDecor home">
              {/* Above the fold on every page - must not be lazy-loaded. Wrapped in a real box so the <picture> sources don't become flex items. */}
              <span className="flex shrink-0 items-center">
                <OptimizedImage
                  src="/logo.png"
                  alt="HOMSOFADECOR"
                  className={cn('w-auto object-contain transition-all duration-300', scrolled ? 'h-8 sm:h-9' : 'h-9 sm:h-10 md:h-11')}
                  width={160}
                  height={48}
                  loading="eager"
                  fetchPriority="high"
                />
              </span>
              <span className="flex min-w-0 flex-col leading-none">
                <span className="font-heading text-[16px] font-bold tracking-tight text-primary whitespace-nowrap sm:text-lg md:text-[22px]">HomSofaDecor</span>
                <span className="hidden sm:block text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-foreground mt-1">Custom Sofa Studio</span>
              </span>
            </Link>

            {/* Desktop menu */}
            <nav className="hidden xl:flex items-center gap-6 xl:gap-8" aria-label="Primary">
              <Link to="/" className={navLinkClass('/')}>Home</Link>
              <Link to="/about-homsofadecor" className={navLinkClass('/about-homsofadecor')}>About Us</Link>

              {/* Sofas dropdown */}
              <div className="relative group">
                <button className={cn(navLinkClass('/products'), 'flex items-center gap-1')} aria-haspopup="true">
                  Sofas <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" aria-hidden="true" />
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
                  <div className="bg-card/98 backdrop-blur-md border border-border/70 rounded-2xl shadow-[0_28px_60px_-24px_rgba(24,36,31,0.4)] p-2 min-w-[250px] max-h-[70vh] overflow-y-auto">
                    <p className="px-3 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Shop by collection</p>
                    {sofaCategories.map(cat => (
                      <Link key={cat.id} to={`/category/${cat.slug}`} className="block rounded-lg px-3 py-2 text-sm text-foreground/85 hover:bg-accent hover:text-primary transition-colors">
                        {cat.name}
                      </Link>
                    ))}
                    {sofaCategories.length === 0 && categoriesLoading && (
                      <span className="block px-3 py-2 text-sm text-muted-foreground">Loading...</span>
                    )}
                    {sofaCategories.length === 0 && categoriesError && (
                      <span role="alert" className="block px-3 py-2 text-sm text-muted-foreground">Categories temporarily unavailable</span>
                    )}
                    <Link to="/products" className="mt-1 flex items-center justify-between rounded-lg border-t border-border/70 px-3 py-2.5 text-sm font-semibold text-secondary hover:bg-accent transition-colors">
                      View all sofas <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Services dropdown */}
              <div className="relative group">
                <button className={cn(navLinkClass('/services'), 'flex items-center gap-1')} aria-haspopup="true">
                  Services <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" aria-hidden="true" />
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-200 z-50">
                  <div className="bg-card/98 backdrop-blur-md border border-border/70 rounded-2xl shadow-[0_28px_60px_-24px_rgba(24,36,31,0.4)] p-2 min-w-[250px] max-h-[70vh] overflow-y-auto">
                    <p className="px-3 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Our services</p>
                    {serviceCategories.map(cat => (
                      <Link key={cat.id} to={`/services/${cat.slug}`} className="block rounded-lg px-3 py-2 text-sm text-foreground/85 hover:bg-accent hover:text-primary transition-colors">
                        {cat.name}
                      </Link>
                    ))}
                    {serviceCategories.length === 0 && categoriesError && (
                      <span role="alert" className="block px-3 py-2 text-sm text-muted-foreground">Categories temporarily unavailable</span>
                    )}
                    <Link to="/services" className="mt-1 flex items-center justify-between rounded-lg border-t border-border/70 px-3 py-2.5 text-sm font-semibold text-secondary hover:bg-accent transition-colors">
                      View all services <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>

              <Link to="/gallery" className={navLinkClass('/gallery')}>Gallery</Link>
              <Link to="/blog" className={navLinkClass('/blog')}>Blog</Link>
              <Link to="/contact" className={navLinkClass('/contact')}>Contact</Link>
            </nav>

            {/* Right side - slight right nudge on phones balances the logo inset */}
            <div className="-mr-1.5 flex items-center gap-0.5 sm:mr-0 sm:gap-1 md:gap-2">
              {/* Search */}
              <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Search" className="min-h-[44px] min-w-[44px] rounded-full hover:bg-accent">
                    <Search className="h-[19px] w-[19px]" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-2xl top-[15%] translate-y-0 rounded-2xl">
                  <DialogTitle className="font-heading">Search Products</DialogTitle>
                  <SearchBar onClose={() => setSearchOpen(false)} />
                </DialogContent>
              </Dialog>

              <Link to="/cart" aria-label={`Shopping cart${totalItems > 0 ? ` (${totalItems} items)` : ''}`} className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-accent transition-colors">
                <ShoppingCart className="h-[19px] w-[19px] text-foreground" />
                {totalItems > 0 && (
                  <span className="absolute top-1 right-0.5 bg-secondary text-secondary-foreground text-[10px] w-[18px] h-[18px] rounded-full flex items-center justify-center font-semibold ring-2 ring-background">
                    {totalItems}
                  </span>
                )}
              </Link>

              {/* Account / Auth */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Account menu" className="rounded-full min-h-[44px] min-w-[44px] hover:bg-accent">
                      <User className="h-[19px] w-[19px]" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 rounded-xl">
                    <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild><Link to="/account"><User className="h-4 w-4 mr-2" />My Account</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/account?tab=orders"><Package className="h-4 w-4 mr-2" />My Orders</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link to="/account?tab=wishlist"><Heart className="h-4 w-4 mr-2" />Wishlist</Link></DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={async () => { await signOut(); navigate('/'); }}>
                      <LogOut className="h-4 w-4 mr-2" />Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button asChild variant="ghost" size="sm" className="hidden xl:inline-flex gap-1.5 rounded-full hover:bg-accent">
                  <Link to="/auth"><LogIn className="h-4 w-4" />Login</Link>
                </Button>
              )}

              <Button asChild className="hidden xl:inline-flex ml-1 bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full text-xs px-5 h-9 font-semibold tracking-wide shadow-sm">
                <Link to="/contact">Enquire Now</Link>
              </Button>

              {/* Mobile hamburger */}
              <Sheet
                open={mobileOpen}
                onOpenChange={open => {
                  setMobileOpen(open);
                  if (!open) {
                    setSofasOpen(false);
                    setServicesOpen(false);
                  }
                }}
              >
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Open menu" className="xl:hidden rounded-full min-h-[44px] min-w-[44px] hover:bg-accent">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" hideCloseButton className="flex h-dvh w-full flex-col gap-0 border-r-0 bg-background p-0 sm:max-w-none">
                  <SheetDescription className="sr-only">HomSofaDecor site navigation</SheetDescription>

                  {/* Drawer header */}
                  <div className="relative overflow-hidden bg-primary text-primary-foreground">
                    <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[hsl(36_55%_55%)]/15 blur-2xl" aria-hidden="true" />
                    <div className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-[hsl(36_55%_55%)]/10 blur-2xl" aria-hidden="true" />
                    <div className="relative flex items-center justify-between gap-3 px-5 pb-5 pt-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-foreground p-1 shadow-sm">
                          <OptimizedImage src="/logo.png" alt="HOMSOFADECOR" className="h-full w-full object-contain" width={96} height={96} loading="eager" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-none">
                          <SheetTitle className="m-0 font-heading text-xl font-semibold tracking-tight text-primary-foreground">HomSofaDecor</SheetTitle>
                          <span className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[hsl(36_62%_74%)]">Custom Sofa Studio</span>
                        </span>
                      </div>
                      <SheetClose asChild>
                        <button
                          type="button"
                          aria-label="Close menu"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-primary-foreground transition-all duration-200 hover:bg-white/20 active:scale-95"
                        >
                          <X className="h-5 w-5" aria-hidden="true" />
                        </button>
                      </SheetClose>
                    </div>
                  </div>

                  {/* Scrollable navigation */}
                  <nav aria-label="Mobile" className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
                    <div className="space-y-0.5">
                      <MobileNavRow to="/" label="Home" icon={Home} active={isMobileActive('/')} onNavigate={closeMobile} />
                      <MobileNavRow to="/about-homsofadecor" label="About Us" icon={Info} active={isMobileActive('/about-homsofadecor')} onNavigate={closeMobile} />

                      {/* Sofas accordion */}
                      <Collapsible open={sofasOpen} onOpenChange={setSofasOpen}>
                        <CollapsibleTrigger
                          className={cn(
                            'flex min-h-[52px] w-full items-center gap-3.5 rounded-xl px-3 text-left text-[15px] font-medium transition-colors',
                            isMobileActive('/products') ? 'bg-accent text-primary' : 'text-foreground/85 hover:bg-accent/60 hover:text-primary'
                          )}
                        >
                          <Armchair className={cn('h-[18px] w-[18px] shrink-0', isMobileActive('/products') ? 'text-secondary' : 'text-secondary/75')} aria-hidden="true" />
                          <span className="flex-1">Sofas</span>
                          <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-300', sofasOpen ? 'rotate-180 text-secondary' : 'text-muted-foreground')} aria-hidden="true" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                          <div className="mb-2 ml-[21px] mt-1 space-y-0.5 border-l border-border/70 pl-3">
                            {sofaCategories.map(cat => (
                              <Link key={cat.id} to={`/category/${cat.slug}`} onClick={closeMobile} className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-primary">
                                <span>{cat.name}</span>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
                              </Link>
                            ))}
                            {sofaCategories.length === 0 && categoriesLoading && (
                              <span className="block px-3 py-2.5 text-sm text-muted-foreground">Loading...</span>
                            )}
                            {sofaCategories.length === 0 && categoriesError && (
                              <span role="alert" className="block px-3 py-2.5 text-sm text-muted-foreground">Categories temporarily unavailable</span>
                            )}
                            {sofaCategories.length === 0 && !categoriesLoading && !categoriesError && (
                              <span className="block px-3 py-2.5 text-sm text-muted-foreground">Explore our collection</span>
                            )}
                            <Link to="/products" onClick={closeMobile} className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-sm font-semibold text-secondary transition-colors hover:bg-accent/60 hover:text-primary">
                              View all sofas <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                            </Link>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      {/* Services accordion */}
                      <Collapsible open={servicesOpen} onOpenChange={setServicesOpen}>
                        <CollapsibleTrigger
                          className={cn(
                            'flex min-h-[52px] w-full items-center gap-3.5 rounded-xl px-3 text-left text-[15px] font-medium transition-colors',
                            isMobileActive('/services') ? 'bg-accent text-primary' : 'text-foreground/85 hover:bg-accent/60 hover:text-primary'
                          )}
                        >
                          <Wrench className={cn('h-[18px] w-[18px] shrink-0', isMobileActive('/services') ? 'text-secondary' : 'text-secondary/75')} aria-hidden="true" />
                          <span className="flex-1">Services</span>
                          <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-300', servicesOpen ? 'rotate-180 text-secondary' : 'text-muted-foreground')} aria-hidden="true" />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="overflow-hidden data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down">
                          <div className="mb-2 ml-[21px] mt-1 space-y-0.5 border-l border-border/70 pl-3">
                            {serviceCategories.map(cat => (
                              <Link key={cat.id} to={`/services/${cat.slug}`} onClick={closeMobile} className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-primary">
                                <span>{cat.name}</span>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-50" aria-hidden="true" />
                              </Link>
                            ))}
                            {serviceCategories.length === 0 && categoriesLoading && (
                              <span className="block px-3 py-2.5 text-sm text-muted-foreground">Loading...</span>
                            )}
                            {serviceCategories.length === 0 && categoriesError && (
                              <span role="alert" className="block px-3 py-2.5 text-sm text-muted-foreground">Categories temporarily unavailable</span>
                            )}
                            {serviceCategories.length === 0 && !categoriesLoading && !categoriesError && (
                              <span className="block px-3 py-2.5 text-sm text-muted-foreground">Explore our services</span>
                            )}
                            <Link to="/services" onClick={closeMobile} className="flex min-h-[44px] items-center justify-between gap-2 rounded-lg px-3 text-sm font-semibold text-secondary transition-colors hover:bg-accent/60 hover:text-primary">
                              View all services <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                            </Link>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>

                      <MobileNavRow to="/gallery" label="Gallery" icon={Images} active={isMobileActive('/gallery')} onNavigate={closeMobile} />
                      <MobileNavRow to="/blog" label="Blog" icon={Newspaper} active={isMobileActive('/blog')} onNavigate={closeMobile} />
                      <MobileNavRow to="/contact" label="Contact" icon={MessageSquare} active={isMobileActive('/contact')} onNavigate={closeMobile} />
                    </div>

                    <p className="px-3 pb-1.5 pt-6 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Account &amp; Orders</p>
                    <div className="space-y-0.5">
                      {user ? (
                        <>
                          <MobileNavRow to="/account" label="My Account" icon={User} active={accountActive} onNavigate={closeMobile} />
                          <MobileNavRow to="/account?tab=orders" label="My Orders" icon={Package} active={false} onNavigate={closeMobile} />
                          <MobileNavRow to="/account?tab=wishlist" label="Wishlist" icon={Heart} active={false} onNavigate={closeMobile} />
                        </>
                      ) : (
                        <MobileNavRow to="/auth" label="Login / Sign Up" icon={LogIn} active={authActive} onNavigate={closeMobile} />
                      )}
                      <MobileNavRow to="/track-order" label="Track Order" icon={Package} active={isMobileActive('/track-order')} onNavigate={closeMobile} />
                      {user && (
                        <button
                          type="button"
                          onClick={async () => {
                            await signOut();
                            closeMobile();
                            navigate('/');
                          }}
                          className="flex min-h-[52px] w-full items-center gap-3.5 rounded-xl px-3 text-left text-[15px] font-medium text-foreground/85 transition-colors hover:bg-accent/60 hover:text-primary"
                        >
                          <LogOut className="h-[18px] w-[18px] shrink-0 text-secondary/75" aria-hidden="true" />
                          <span className="flex-1">Sign Out</span>
                        </button>
                      )}
                    </div>
                  </nav>

                  {/* Pinned contact footer */}
                  <div className="border-t border-border/70 bg-card px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                    <div className="space-y-1">
                      <a href={`tel:${PHONE_PRIMARY_TEL}`} className="flex min-h-[44px] items-center gap-3 text-sm font-medium text-primary transition-colors hover:text-secondary">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary/10 bg-primary/5">
                          <Phone className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {PHONE_PRIMARY}
                      </a>
                      <a href={`mailto:${EMAIL}`} className="flex min-h-[44px] items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-primary">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60">
                          <Mail className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {EMAIL}
                      </a>
                    </div>
                    <Button asChild className="mt-3 h-12 w-full rounded-full bg-secondary text-sm font-semibold tracking-wide text-secondary-foreground shadow-sm hover:bg-secondary/90">
                      <Link to="/contact" onClick={closeMobile}>Enquire Now <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
