import { Helmet } from '@/lib/helmet-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const AdminAbandonedCarts = () => {
  const { data: carts } = useQuery({
    queryKey: ['admin-abandoned-carts'],
    queryFn: async () => {
      const { data } = await supabase.from('abandoned_carts').select('*').order('updated_at', { ascending: false });
      return data || [];
    },
  });

  return (
    <div>
      <Helmet><title>Abandoned Carts | Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Abandoned Carts</h1>
      <p className="text-sm text-muted-foreground mb-6">Customers who entered an email at checkout but didn't complete the purchase. A 24h reminder is sent automatically.</p>

      <div className="overflow-x-auto border border-border rounded-lg bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/40">
            <tr>
              <th className="text-left p-3">Email</th>
              <th className="text-left p-3">Name / Phone</th>
              <th className="text-left p-3">Items</th>
              <th className="text-right p-3">Subtotal</th>
              <th className="text-left p-3">Last update</th>
              <th className="text-left p-3">Reminder</th>
              <th className="text-left p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {(carts || []).map(c => {
              const items = (c.items as any[]) || [];
              return (
                <tr key={c.id} className="border-t border-border">
                  <td className="p-3"><a href={`mailto:${c.email}`} className="text-secondary hover:underline">{c.email}</a></td>
                  <td className="p-3">{c.customer_name || '-'}{c.phone ? <div className="text-xs text-muted-foreground">{c.phone}</div> : null}</td>
                  <td className="p-3">{items.length} item{items.length === 1 ? '' : 's'}</td>
                  <td className="p-3 text-right">₹{Number(c.subtotal).toLocaleString('en-IN')}</td>
                  <td className="p-3">{format(new Date(c.updated_at), 'dd MMM, hh:mm a')}</td>
                  <td className="p-3">{c.reminder_sent_at ? format(new Date(c.reminder_sent_at), 'dd MMM') : <span className="text-muted-foreground">Pending</span>}</td>
                  <td className="p-3">{c.recovered ? <span className="text-green-700 text-xs font-semibold">Recovered</span> : <span className="text-amber-700 text-xs">Open</span>}</td>
                </tr>
              );
            })}
            {(carts || []).length === 0 && <tr><td colSpan={7} className="p-6 text-center text-muted-foreground">No abandoned carts yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAbandonedCarts;
