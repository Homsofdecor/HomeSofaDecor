import { Link, useNavigate } from '@/lib/router-compat';
import { ShoppingCart, Menu, Phone, Mail, ChevronDown, User, Package, Heart, LogOut, LogIn, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from '@/components/ui/dialog';
import SearchBar from '@/components/SearchBar';
import OptimizedImage from '@/components/OptimizedImage';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { EMAIL, PHONE_PRIMARY, PHONE_PRIMARY_TEL, PHONE_SECONDARY, PHONE_SECONDARY_TEL } from '@/config/business';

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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sofasOpen, setSofasOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['nav-categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').eq('is_active', true).order('display_order');
      return data || [];
    },
  });

  const sofaCategories = categories?.filter(c => (c.display_order ?? 0) <= 12) || [];
  const serviceCategories = categories?.filter(c => (c.display_order ?? 0) > 12) || [];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur">
      {/* Top bar */}
      <div className="hidden md:block bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 flex items-center justify-between py-2 text-xs">
          <div className="flex items-center gap-5">
            <a href={`tel:${PHONE_PRIMARY_TEL}`} className="flex items-center gap-1.5 hover:text-secondary transition-colors">
              <Phone className="h-3 w-3" /> {PHONE_PRIMARY}
            </a>
            <a href={`tel:${PHONE_SECONDARY_TEL}`} className="flex items-center gap-1.5 hover:text-secondary transition-colors">
              <Phone className="h-3 w-3" /> {PHONE_SECONDARY}
            </a>
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-1.5 hover:text-secondary transition-colors">
              <Mail className="h-3 w-3" /> {EMAIL}
            </a>
          </div>
          <div className="flex items-center gap-3">
            {socialLinks.map(s => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="hover:text-secondary transition-colors">
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4 flex items-center justify-between py-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            {/* Above the fold on every page - must not be lazy-loaded. */}
            <OptimizedImage src="/logo.png" alt="HOMSOFADECOR" className="h-10 md:h-12 w-auto object-contain" width={160} height={48} loading="eager" fetchPriority="high" />
            <span className="font-heading text-base sm:text-lg md:text-xl font-bold text-primary tracking-tight whitespace-nowrap">HomSofaDecor</span>
          </Link>

          {/* Desktop menu */}
          <nav className="hidden lg:flex items-center gap-7">
            <Link to="/" className="text-sm font-medium text-foreground hover:text-secondary transition-colors">Home</Link>
            <Link to="/about-homsofadecor" className="text-sm font-medium text-foreground hover:text-secondary transition-colors">About Us</Link>

            {/* Sofas dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-secondary transition-colors">
                Sofas <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="bg-card border border-border rounded-lg shadow-xl py-2 min-w-[220px]">
                  {sofaCategories.map(cat => (
                    <Link key={cat.id} to={`/category/${cat.slug}`} className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-secondary transition-colors">
                      {cat.name}
                    </Link>
                  ))}
                  {sofaCategories.length === 0 && (
                    <span className="block px-4 py-2 text-sm text-muted-foreground">Loading...</span>
                  )}
                </div>
              </div>
            </div>

            {/* Services dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-secondary transition-colors">
                Services <ChevronDown className="h-3.5 w-3.5 transition-transform group-hover:rotate-180" />
              </button>
              <div className="absolute top-full left-0 pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="bg-card border border-border rounded-lg shadow-xl py-2 min-w-[220px]">
                  {serviceCategories.map(cat => (
                    <Link key={cat.id} to={`/services/${cat.slug}`} className="block px-4 py-2 text-sm text-foreground hover:bg-muted hover:text-secondary transition-colors">
                      {cat.name}
                    </Link>
                  ))}
                  <Link to="/services" className="block px-4 py-2 text-sm font-medium text-secondary hover:bg-muted transition-colors">
                    View All Services →
                  </Link>
                </div>
              </div>
            </div>

            <Link to="/gallery" className="text-sm font-medium text-foreground hover:text-secondary transition-colors">Gallery</Link>
            <Link to="/blog" className="text-sm font-medium text-foreground hover:text-secondary transition-colors">Blog</Link>
            <Link to="/contact" className="text-sm font-medium text-foreground hover:text-secondary transition-colors">Contact</Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
            {/* Search */}
            <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Search" className="min-h-[44px] min-w-[44px]">
                  <Search className="h-5 w-5" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl top-[15%] translate-y-0">
                <DialogTitle>Search Products</DialogTitle>
                <SearchBar onClose={() => setSearchOpen(false)} />
              </DialogContent>
            </Dialog>

            <Link to="/cart" aria-label={`Shopping cart${totalItems > 0 ? ` (${totalItems} items)` : ''}`} className="relative min-h-[44px] min-w-[44px] flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-foreground" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-secondary text-secondary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Account / Auth */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Account menu" className="rounded-full">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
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
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex gap-1.5">
                <Link to="/auth"><LogIn className="h-4 w-4" />Login</Link>
              </Button>
            )}

            <Button asChild className="hidden sm:inline-flex bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full text-xs px-5">
              <Link to="/contact">Enquire Now</Link>
            </Button>

            {/* Mobile hamburger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-0">
                <SheetTitle className="px-6 pt-6 pb-2 font-heading text-lg text-primary">Menu</SheetTitle>
                <nav className="flex flex-col px-4 pb-6">
                  <Link to="/" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center">Home</Link>
                  <Link to="/about-homsofadecor" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center">About Us</Link>

                  {/* Sofas accordion */}
                  <Collapsible open={sofasOpen} onOpenChange={setSofasOpen}>
                    <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-2 text-sm font-medium border-b border-border">
                      Sofas <ChevronDown className={`h-4 w-4 transition-transform ${sofasOpen ? 'rotate-180' : ''}`} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-4">
                      {sofaCategories.map(cat => (
                        <Link key={cat.id} to={`/category/${cat.slug}`} onClick={() => setMobileOpen(false)} className="block py-2 px-2 text-sm text-muted-foreground hover:text-secondary">
                          {cat.name}
                        </Link>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>

                  {/* Services accordion */}
                  <Collapsible open={servicesOpen} onOpenChange={setServicesOpen}>
                    <CollapsibleTrigger className="flex items-center justify-between w-full py-3 px-2 text-sm font-medium border-b border-border">
                      Services <ChevronDown className={`h-4 w-4 transition-transform ${servicesOpen ? 'rotate-180' : ''}`} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-4">
                      {serviceCategories.map(cat => (
                        <Link key={cat.id} to={`/services/${cat.slug}`} onClick={() => setMobileOpen(false)} className="block py-2 px-2 text-sm text-muted-foreground hover:text-secondary">
                          {cat.name}
                        </Link>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>

                  <Link to="/gallery" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center">Gallery</Link>
                  <Link to="/blog" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center">Blog</Link>
                  <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center">Contact</Link>
                  {user ? (
                    <>
                      <Link to="/account" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center"><User className="h-4 w-4 mr-2" />My Account</Link>
                      <button onClick={() => { signOut(); setMobileOpen(false); }} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center text-left"><LogOut className="h-4 w-4 mr-2" />Sign Out</button>
                    </>
                  ) : (
                    <Link to="/auth" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center"><LogIn className="h-4 w-4 mr-2" />Login / Sign Up</Link>
                  )}
                  <Link to="/track-order" onClick={() => setMobileOpen(false)} className="py-3 px-2 text-sm font-medium border-b border-border min-h-[44px] flex items-center"><Package className="h-4 w-4 mr-2" />Track Order</Link>

                  <div className="mt-4 space-y-3 px-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Phone className="h-3 w-3" /> {PHONE_PRIMARY}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" /> {EMAIL}
                    </div>
                    <Button asChild className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90 rounded-full text-xs">
                      <Link to="/contact" onClick={() => setMobileOpen(false)}>Enquire Now</Link>
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
