import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Copy, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const PAGE_SIZE = 20;

const AdminProducts = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await supabase.from('categories').select('*').order('display_order');
      return data || [];
    },
  });

  const { data: productsData } = useQuery({
    queryKey: ['admin-products', search, categoryFilter, stockFilter, sortBy, page],
    queryFn: async () => {
      let q = supabase.from('products').select('*, categories(name)', { count: 'exact' });
      if (search) q = q.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
      if (categoryFilter !== 'all') q = q.eq('category_id', categoryFilter);
      if (stockFilter !== 'all') q = q.eq('stock_status', stockFilter);
      const ascending = sortBy === 'name';
      q = q.order(sortBy, { ascending }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
      const { data, count } = await q;
      return { products: data || [], total: count || 0 };
    },
  });

  const products = productsData?.products || [];
  const totalPages = Math.ceil((productsData?.total || 0) / PAGE_SIZE);

  const toggleMutation = useMutation({
    mutationFn: async ({ id, field, value }: { id: string; field: string; value: boolean }) => {
      const { error } = await supabase.from('products').update({ [field]: value } as never).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-products'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Product deleted'); },
  });

  const duplicateMutation = useMutation({
    mutationFn: async (product: any) => {
      const { id, created_at, updated_at, categories: _cat, ...rest } = product;
      const { error } = await supabase.from('products').insert({ ...rest, name: `${rest.name} (Copy)`, slug: `${rest.slug}-copy-${Date.now()}` });
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Product duplicated'); },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('products').delete().in('id', selected);
      if (error) throw error;
    },
    onSuccess: () => { setSelected([]); qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Deleted'); },
  });

  const bulkToggleMutation = useMutation({
    mutationFn: async ({ field, value }: { field: string; value: boolean }) => {
      const { error } = await supabase.from('products').update({ [field]: value } as never).in('id', selected);
      if (error) throw error;
    },
    onSuccess: () => { setSelected([]); qc.invalidateQueries({ queryKey: ['admin-products'] }); toast.success('Updated'); },
  });

  const toggleSelect = (id: string) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(s => s.length === products.length ? [] : products.map(p => p.id));

  return (
    <>
      <Helmet><title>Manage Products | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Products</h1>
        <Button asChild><Link to="/admin/products/new"><Plus className="mr-2 h-4 w-4" /> Add New Product</Link></Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <Input placeholder="Search by name or SKU..." value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="w-64" />
        <Select value={categoryFilter} onValueChange={v => { setCategoryFilter(v); setPage(0); }}>
          <SelectTrigger className="w-44"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={stockFilter} onValueChange={v => { setStockFilter(v); setPage(0); }}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Stock</SelectItem>
            <SelectItem value="in_stock">In Stock</SelectItem>
            <SelectItem value="out_of_stock">Out of Stock</SelectItem>
            <SelectItem value="on_backorder">On Backorder</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={v => { setSortBy(v); setPage(0); }}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at">Newest</SelectItem>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="price">Price</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="flex items-center gap-3 mb-4 p-3 bg-muted rounded-lg">
          <span className="text-sm font-medium">{selected.length} selected</span>
          <Button size="sm" variant="destructive" onClick={() => bulkDeleteMutation.mutate()}>Delete</Button>
          <Button size="sm" variant="outline" onClick={() => bulkToggleMutation.mutate({ field: 'is_featured', value: true })}>Mark Featured</Button>
          <Button size="sm" variant="outline" onClick={() => bulkToggleMutation.mutate({ field: 'is_active', value: false })}>Deactivate</Button>
        </div>
      )}

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"><Checkbox checked={selected.length === products.length && products.length > 0} onCheckedChange={toggleAll} /></TableHead>
              <TableHead className="w-14">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="w-28">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map(p => (
              <TableRow key={p.id}>
                <TableCell><Checkbox checked={selected.includes(p.id)} onCheckedChange={() => toggleSelect(p.id)} /></TableCell>
                <TableCell>
                  {p.thumbnail ? (
                    <OptimizedImage src={p.thumbnail} fallback={PLACEHOLDER_IMAGES.productDefault} alt={p.name} className="h-10 w-10 object-cover rounded" />
                  ) : (
                    <div className="h-10 w-10 bg-muted rounded flex items-center justify-center text-muted-foreground text-xs">No img</div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell className="text-muted-foreground text-xs">{p.sku || '-'}</TableCell>
                <TableCell>{(p.categories as any)?.name || '-'}</TableCell>
                <TableCell>
                  ₹{Number(p.price).toLocaleString('en-IN')}
                  {p.sale_price && <span className="text-xs text-muted-foreground block">Sale: ₹{Number(p.sale_price).toLocaleString('en-IN')}</span>}
                </TableCell>
                <TableCell>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.stock_status === 'in_stock' ? 'bg-green-100 text-green-700' : p.stock_status === 'out_of_stock' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {p.stock_status.replace('_', ' ')}
                  </span>
                </TableCell>
                <TableCell>
                  <Switch checked={p.is_featured ?? false} onCheckedChange={v => toggleMutation.mutate({ id: p.id, field: 'is_featured', value: v })} />
                </TableCell>
                <TableCell>
                  <Switch checked={p.is_active ?? true} onCheckedChange={v => toggleMutation.mutate({ id: p.id, field: 'is_active', value: v })} />
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" asChild><Link to={`/admin/products/edit/${p.id}`}><Pencil className="h-4 w-4" /></Link></Button>
                    <Button variant="ghost" size="icon" onClick={() => duplicateMutation.mutate(p)}><Copy className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {products.length === 0 && (
              <TableRow><TableCell colSpan={10} className="text-center text-muted-foreground py-8">No products found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">Page {page + 1} of {totalPages} ({productsData?.total} products)</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
            </Button>
            <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminProducts;
