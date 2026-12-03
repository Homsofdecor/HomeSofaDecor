import { useEffect, useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Package, ShoppingCart, FileText, Users, Search, LayoutDashboard, Settings, Image, Tag, Mail } from 'lucide-react';

const STATIC_PAGES = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
  { label: 'Blog Posts', path: '/admin/blog', icon: FileText },
  { label: 'Customers', path: '/admin/customers', icon: Users },
  { label: 'Coupons', path: '/admin/coupons', icon: Tag },
  { label: 'Subscribers', path: '/admin/subscribers', icon: Mail },
  { label: 'Media Library', path: '/admin/media', icon: Image },
  { label: 'Settings', path: '/admin/settings', icon: Settings },
  { label: 'Audit Log', path: '/admin/audit-log', icon: Search },
];

const AdminGlobalSearch = ({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const { data } = useQuery({
    queryKey: ['admin-search', q],
    queryFn: async () => {
      if (!q || q.length < 2) return { products: [], orders: [], blog: [] };
      const [products, orders, blog] = await Promise.all([
        supabase.from('products').select('id, name, slug').ilike('name', `%${q}%`).limit(5),
        supabase.from('orders').select('id, order_number, customer_name').or(`order_number.ilike.%${q}%,customer_name.ilike.%${q}%,customer_email.ilike.%${q}%`).limit(5),
        supabase.from('blog_posts').select('id, title, slug').ilike('title', `%${q}%`).limit(5),
      ]);
      return { products: products.data || [], orders: orders.data || [], blog: blog.data || [] };
    },
    enabled: open && q.length >= 2,
  });

  const go = (path: string) => { onOpenChange(false); setQ(''); navigate(path); };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search products, orders, posts, pages..." value={q} onValueChange={setQ} />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Pages">
          {STATIC_PAGES.map(p => (
            <CommandItem key={p.path} onSelect={() => go(p.path)}>
              <p.icon className="mr-2 h-4 w-4" /> {p.label}
            </CommandItem>
          ))}
        </CommandGroup>
        {(data?.products?.length ?? 0) > 0 && (
          <CommandGroup heading="Products">
            {data!.products.map(p => (
              <CommandItem key={p.id} onSelect={() => go(`/admin/products/edit/${p.id}`)}>
                <Package className="mr-2 h-4 w-4" /> {p.name}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {(data?.orders?.length ?? 0) > 0 && (
          <CommandGroup heading="Orders">
            {data!.orders.map(o => (
              <CommandItem key={o.id} onSelect={() => go(`/admin/orders/${o.id}`)}>
                <ShoppingCart className="mr-2 h-4 w-4" /> {o.order_number || o.id.slice(0, 8)} - {o.customer_name}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {(data?.blog?.length ?? 0) > 0 && (
          <CommandGroup heading="Blog Posts">
            {data!.blog.map(b => (
              <CommandItem key={b.id} onSelect={() => go(`/admin/blog/edit/${b.id}`)}>
                <FileText className="mr-2 h-4 w-4" /> {b.title}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
};

export const useAdminSearchHotkey = (setOpen: (o: boolean) => void) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setOpen]);
};

export default AdminGlobalSearch;