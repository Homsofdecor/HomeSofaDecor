import { Helmet } from '@/lib/helmet-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { Search, Download, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-300',
  processing: 'bg-orange-100 text-orange-800 border-orange-300',
  shipped: 'bg-purple-100 text-purple-800 border-purple-300',
  delivered: 'bg-green-100 text-green-800 border-green-300',
  cancelled: 'bg-red-100 text-red-800 border-red-300',
};

const paymentColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  paid: 'bg-green-100 text-green-800 border-green-300',
  failed: 'bg-red-100 text-red-800 border-red-300',
  refunded: 'bg-muted text-muted-foreground',
};

const AdminOrders = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();

  const { data: orders } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const filtered = (orders || []).filter(o => {
    if (search) {
      const s = search.toLowerCase();
      if (!o.order_number?.toLowerCase().includes(s) && !o.customer_name.toLowerCase().includes(s) && !o.customer_phone.toLowerCase().includes(s)) return false;
    }
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (paymentFilter !== 'all' && o.payment_status !== paymentFilter) return false;
    if (dateFrom && new Date(o.created_at) < dateFrom) return false;
    if (dateTo) { const end = new Date(dateTo); end.setHours(23, 59, 59); if (new Date(o.created_at) > end) return false; }
    return true;
  });

  const exportCSV = () => {
    const headers = ['Order #', 'Customer', 'Phone', 'Email', 'Total', 'Status', 'Payment', 'Date'];
    const rows = filtered.map(o => [o.order_number, o.customer_name, o.customer_phone, o.customer_email, o.total, o.status, o.payment_status, format(new Date(o.created_at), 'yyyy-MM-dd')]);
    const esc = (c: any) => `"${String(c ?? '').replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map(r => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `orders-${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click();
  };

  const getItemsCount = (items: any) => { try { return Array.isArray(items) ? items.length : 0; } catch { return 0; } };

  return (
    <>
      <Helmet><title>Manage Orders | HOMSOFADECOR Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Orders</h1>
        <Button variant="outline" onClick={exportCSV}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search order #, name, phone..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Payment" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payment</SelectItem>
            {['pending', 'paid', 'failed', 'refunded'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn('w-[130px] justify-start text-left font-normal', !dateFrom && 'text-muted-foreground')}>
              <CalendarIcon className="mr-2 h-4 w-4" />{dateFrom ? format(dateFrom, 'MMM d') : 'From'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} className="p-3 pointer-events-auto" /></PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn('w-[130px] justify-start text-left font-normal', !dateTo && 'text-muted-foreground')}>
              <CalendarIcon className="mr-2 h-4 w-4" />{dateTo ? format(dateTo, 'MMM d') : 'To'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={dateTo} onSelect={setDateTo} className="p-3 pointer-events-auto" /></PopoverContent>
        </Popover>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead><TableHead>Customer</TableHead><TableHead>Phone</TableHead><TableHead>Date</TableHead>
              <TableHead>Items</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Payment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(o => (
              <TableRow key={o.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/admin/orders/${o.id}`)}>
                <TableCell className="font-medium">{o.order_number}</TableCell>
                <TableCell>{o.customer_name}</TableCell>
                <TableCell>{o.customer_phone}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{format(new Date(o.created_at), 'MMM d, yyyy')}</TableCell>
                <TableCell>{getItemsCount(o.items)}</TableCell>
                <TableCell>₹{Number(o.total).toLocaleString('en-IN')}</TableCell>
                <TableCell><Badge variant="outline" className={statusColors[o.status] || ''}>{o.status}</Badge></TableCell>
                <TableCell><Badge variant="outline" className={paymentColors[o.payment_status] || ''}>{o.payment_status}</Badge></TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">No orders found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AdminOrders;
