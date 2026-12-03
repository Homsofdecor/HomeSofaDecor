import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { Search, Ban, ShieldCheck } from 'lucide-react';

const AdminCustomers = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any>(null);

  const { data: customers, isLoading } = useQuery({
    queryKey: ['admin-customers'],
    queryFn: async () => {
      const { data: profiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      const { data: orders } = await supabase.from('orders').select('user_id,total,created_at,status');
      const map: Record<string, { count: number; spent: number; last: string | null }> = {};
      (orders || []).forEach(o => {
        if (!o.user_id) return;
        const m = map[o.user_id] || { count: 0, spent: 0, last: null };
        m.count++;
        if (o.status !== 'cancelled') m.spent += Number(o.total || 0);
        if (!m.last || o.created_at > m.last) m.last = o.created_at;
        map[o.user_id] = m;
      });
      return (profiles || []).map(p => ({ ...p, orders: map[p.id]?.count || 0, spent: map[p.id]?.spent || 0, last_order: map[p.id]?.last || null }));
    },
  });

  const blockMutation = useMutation({
    mutationFn: async ({ id, blocked }: { id: string; blocked: boolean }) => {
      const { error } = await supabase.from('profiles').update({ is_blocked: blocked }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-customers'] }); toast.success('Updated'); },
  });

  const filtered = useMemo(() => (customers || []).filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (c.full_name || '').toLowerCase().includes(s) || (c.phone || '').includes(search);
  }), [customers, search]);

  return (
    <>
      <Helmet><title>Customers | HOMSOFADECOR Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Customers</h1>
      <p className="text-sm text-muted-foreground mb-6">Registered customers, their orders and lifetime spend.</p>

      <div className="relative max-w-md mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by name or phone..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Phone</TableHead><TableHead>Orders</TableHead><TableHead>Lifetime ₹</TableHead><TableHead>Last order</TableHead><TableHead>Joined</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">Loading...</TableCell></TableRow> :
              filtered.map(c => (
                <TableRow key={c.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelected(c)}>
                  <TableCell className="font-medium">{c.full_name || 'Unnamed'}</TableCell>
                  <TableCell>{c.phone || '-'}</TableCell>
                  <TableCell>{c.orders}</TableCell>
                  <TableCell>₹{c.spent.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{c.last_order ? format(new Date(c.last_order), 'MMM d, yyyy') : '-'}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{format(new Date(c.created_at), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{c.is_blocked ? <Badge variant="destructive">Blocked</Badge> : <Badge variant="secondary">Active</Badge>}</TableCell>
                </TableRow>
              ))
            }
            {!isLoading && filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No customers found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selected} onOpenChange={o => !o && setSelected(null)}>
        <SheetContent className="w-full sm:max-w-md">
          <SheetHeader><SheetTitle>{selected?.full_name || 'Customer'}</SheetTitle></SheetHeader>
          {selected && (
            <div className="mt-6 space-y-4 text-sm">
              <div><p className="text-xs text-muted-foreground">Phone</p><p>{selected.phone || '-'}</p></div>
              <div><p className="text-xs text-muted-foreground">Joined</p><p>{format(new Date(selected.created_at), 'PPP')}</p></div>
              <div><p className="text-xs text-muted-foreground">Total orders</p><p className="font-semibold">{selected.orders}</p></div>
              <div><p className="text-xs text-muted-foreground">Lifetime spend</p><p className="font-semibold">₹{selected.spent.toLocaleString('en-IN')}</p></div>
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  {selected.is_blocked ? <Ban className="h-4 w-4 text-destructive" /> : <ShieldCheck className="h-4 w-4 text-green-600" />}
                  <span>{selected.is_blocked ? 'Blocked' : 'Active'}</span>
                </div>
                <Switch checked={selected.is_blocked} onCheckedChange={v => { blockMutation.mutate({ id: selected.id, blocked: v }); setSelected({ ...selected, is_blocked: v }); }} />
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};

export default AdminCustomers;
