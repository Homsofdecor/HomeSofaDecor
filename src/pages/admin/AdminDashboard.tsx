import { Helmet } from '@/lib/helmet-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Package, ShoppingCart, MessageSquare, FileText, DollarSign, Clock, Plus, Eye, AlertTriangle, Search, MousePointerClick } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { format, startOfMonth, subDays } from 'date-fns';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const AdminDashboard = () => {
  const monthStart = startOfMonth(new Date()).toISOString();
  const last30 = subDays(new Date(), 29).toISOString();

  const { data: stats } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async () => {
      const [products, orders, pendingOrders, enquiries, blogPosts, monthlyOrders] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }),
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('enquiries').select('id', { count: 'exact', head: true }).eq('is_read', false),
        supabase.from('blog_posts').select('id', { count: 'exact', head: true }).eq('is_published', true),
        supabase.from('orders').select('total').gte('created_at', monthStart).neq('status', 'cancelled'),
      ]);
      const revenue = monthlyOrders.data?.reduce((sum, o) => sum + Number(o.total), 0) || 0;
      return {
        products: products.count || 0,
        orders: orders.count || 0,
        pendingOrders: pendingOrders.count || 0,
        unreadEnquiries: enquiries.count || 0,
        publishedPosts: blogPosts.count || 0,
        revenue,
      };
    },
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(10);
      return data || [];
    },
  });

  const { data: recentEnquiries } = useQuery({
    queryKey: ['admin-recent-enquiries'],
    queryFn: async () => {
      const { data } = await supabase.from('enquiries').select('*').order('created_at', { ascending: false }).limit(5);
      return data || [];
    },
  });

  const { data: chartOrders } = useQuery({
    queryKey: ['admin-chart-orders-30'],
    queryFn: async () => {
      const { data } = await supabase.from('orders').select('created_at, total, status').gte('created_at', last30);
      return data || [];
    },
  });

  const { data: lowStock } = useQuery({
    queryKey: ['admin-low-stock'],
    queryFn: async () => {
      const { data } = await supabase.from('products').select('id, name, slug, stock_quantity, stock_status').eq('is_active', true).neq('stock_status', 'pre_order').order('stock_quantity', { ascending: true }).limit(10);
      return (data || []).filter(p => (p.stock_quantity ?? 0) <= 5);
    },
  });

  // Build daily revenue series
  const revenueSeries = (() => {
    const map: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const k = format(subDays(new Date(), i), 'MMM dd');
      map[k] = 0;
    }
    chartOrders?.forEach(o => {
      if (o.status === 'cancelled') return;
      const k = format(new Date(o.created_at), 'MMM dd');
      if (k in map) map[k] += Number(o.total);
    });
    return Object.entries(map).map(([date, revenue]) => ({ date, revenue }));
  })();

  const statusData = (() => {
    const counts: Record<string, number> = {};
    chartOrders?.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  })();

  const PIE_COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted-foreground))', 'hsl(var(--destructive))'];

  const cards = [
    { title: 'Total Products', value: stats?.products || 0, icon: Package, color: 'text-blue-600' },
    { title: 'Total Orders', value: stats?.orders || 0, icon: ShoppingCart, color: 'text-green-600' },
    { title: 'Revenue This Month', value: `₹${(stats?.revenue || 0).toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-emerald-600' },
    { title: 'Pending Orders', value: stats?.pendingOrders || 0, icon: Clock, color: 'text-yellow-600' },
    { title: 'Unread Enquiries', value: stats?.unreadEnquiries || 0, icon: MessageSquare, color: 'text-red-600' },
    { title: 'Published Posts', value: stats?.publishedPosts || 0, icon: FileText, color: 'text-purple-600' },
  ];

  return (
    <>
      <Helmet><title>Admin Dashboard | HOMSOFADECOR</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-1">Welcome back, Admin</h1>
      <p className="text-muted-foreground mb-6">Here's what's happening with your store.</p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {!stats ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent><Skeleton className="h-7 w-16" /></CardContent>
            </Card>
          ))
        ) : (
          cards.map(c => (
            <Card key={c.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground">{c.title}</CardTitle>
                <c.icon className={`h-4 w-4 ${c.color}`} />
              </CardHeader>
              <CardContent><p className="text-2xl font-bold text-foreground">{c.value}</p></CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Button asChild><Link to="/admin/products/new"><Plus className="mr-2 h-4 w-4" /> Add Product</Link></Button>
        <Button asChild variant="outline"><Link to="/admin/blog/new"><Plus className="mr-2 h-4 w-4" /> Create Blog Post</Link></Button>
        <Button asChild variant="outline"><Link to="/admin/orders"><Eye className="mr-2 h-4 w-4" /> View Orders</Link></Button>
        <Button asChild variant="outline"><Link to="/admin/search-console"><Search className="mr-2 h-4 w-4" /> Search Console</Link></Button>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
        <Card className="xl:col-span-2">
          <CardHeader><CardTitle className="text-lg">Revenue - Last 30 Days</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueSeries}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} interval={4} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN')}`} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Orders by Status</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              {statusData.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center pt-20">No orders in last 30 days</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" outerRadius={80} label={(e: any) => e.name}>
                      {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low stock alert */}
      {lowStock && lowStock.length > 0 && (
        <Card className="mb-6 border-destructive/40">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" /> Low Stock Alerts ({lowStock.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {lowStock.map(p => (
                <div key={p.id} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                  <Link to={`/admin/products/edit/${p.id}`} className="text-sm font-medium hover:underline">{p.name}</Link>
                  <Badge variant={p.stock_quantity === 0 ? 'destructive' : 'secondary'}>{p.stock_quantity ?? 0} left</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader><CardTitle className="text-lg">Recent Orders</CardTitle></CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead><TableHead>Customer</TableHead><TableHead>Date</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders?.map(o => (
                    <TableRow key={o.id}>
                      <TableCell className="font-medium">{o.order_number || '-'}</TableCell>
                      <TableCell>{o.customer_name}</TableCell>
                      <TableCell className="text-muted-foreground">{format(new Date(o.created_at), 'dd MMM yyyy')}</TableCell>
                      <TableCell>₹{Number(o.total).toLocaleString('en-IN')}</TableCell>
                      <TableCell>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[o.status] || 'bg-muted text-muted-foreground'}`}>
                          {o.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!recentOrders || recentOrders.length === 0) && (
                    <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No orders yet</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Recent Enquiries */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Recent Enquiries</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {recentEnquiries?.map(e => (
              <div key={e.id} className="flex items-start justify-between gap-2 pb-3 border-b border-border last:border-0">
                <div>
                  <p className="font-medium text-sm text-foreground">{e.name}</p>
                  <p className="text-xs text-muted-foreground">{e.phone}</p>
                  <p className="text-xs text-muted-foreground">{format(new Date(e.created_at), 'dd MMM yyyy')}</p>
                </div>
                <Badge variant={e.is_read ? 'secondary' : 'destructive'} className="text-[10px] shrink-0">
                  {e.is_read ? 'Read' : 'Unread'}
                </Badge>
              </div>
            ))}
            {(!recentEnquiries || recentEnquiries.length === 0) && (
              <p className="text-center text-muted-foreground py-4">No enquiries yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default AdminDashboard;
