import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const AdminSubscribers = () => {
  const qc = useQueryClient();
  const { data: subs } = useQuery({
    queryKey: ['admin-subscribers'],
    queryFn: async () => {
      const { data } = await supabase.from('subscribers').select('*').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from('subscribers').delete().eq('id', id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-subscribers'] }); toast.success('Removed'); },
  });

  const exportCsv = () => {
    const rows = [['Email', 'Subscribed at'], ...(subs || []).map(s => [s.email, format(new Date(s.created_at), 'yyyy-MM-dd')])];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `subscribers-${format(new Date(), 'yyyy-MM-dd')}.csv`; a.click();
  };

  return (
    <>
      <Helmet><title>Newsletter Subscribers | Admin</title></Helmet>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Newsletter Subscribers ({subs?.length || 0})</h1>
        <Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" /> Export CSV</Button>
      </div>
      <div className="border rounded-lg">
        <Table>
          <TableHeader><TableRow><TableHead>Email</TableHead><TableHead>Subscribed</TableHead><TableHead className="w-16"></TableHead></TableRow></TableHeader>
          <TableBody>
            {subs?.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.email}</TableCell>
                <TableCell className="text-muted-foreground">{format(new Date(s.created_at), 'PPP')}</TableCell>
                <TableCell><Button variant="ghost" size="icon" onClick={() => del.mutate(s.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button></TableCell>
              </TableRow>
            ))}
            {(!subs || subs.length === 0) && <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No subscribers yet</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AdminSubscribers;
