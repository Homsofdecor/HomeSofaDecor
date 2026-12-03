import { Helmet } from '@/lib/helmet-compat';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';

const AdminLoyalty = () => {
  const { data: points } = useQuery({
    queryKey: ['admin-loyalty'],
    queryFn: async () => {
      const { data } = await supabase.from('loyalty_points').select('*, profiles!inner(full_name, phone)').order('created_at', { ascending: false }).limit(500);
      return data || [];
    },
  });
  const { data: refs } = useQuery({
    queryKey: ['admin-referrals'],
    queryFn: async () => {
      const { data } = await supabase.from('referrals').select('*').order('created_at', { ascending: false }).limit(500);
      return data || [];
    },
  });

  return (
    <>
      <Helmet><title>Loyalty & Referrals | Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Loyalty & Referrals</h1>
      <Tabs defaultValue="points">
        <TabsList><TabsTrigger value="points">Points ({points?.length || 0})</TabsTrigger><TabsTrigger value="referrals">Referrals ({refs?.length || 0})</TabsTrigger></TabsList>
        <TabsContent value="points">
          <div className="border rounded-lg">
            <Table>
              <TableHeader><TableRow><TableHead>Customer</TableHead><TableHead>Points</TableHead><TableHead>Reason</TableHead><TableHead>Expires</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
              <TableBody>
                {points?.map((p: any) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.profiles?.full_name || p.user_id.slice(0, 8)}</TableCell>
                    <TableCell className={p.points > 0 ? 'text-green-700 font-semibold' : 'text-destructive'}>{p.points > 0 ? '+' : ''}{p.points}</TableCell>
                    <TableCell><Badge variant="secondary">{p.reason}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{p.expires_at ? format(new Date(p.expires_at), 'MMM d, yyyy') : '-'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(p.created_at), 'MMM d, yyyy')}</TableCell>
                  </TableRow>
                ))}
                {(!points || points.length === 0) && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No loyalty activity yet</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="referrals">
          <div className="border rounded-lg">
            <Table>
              <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Referrer</TableHead><TableHead>Referee</TableHead><TableHead>Reward</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
              <TableBody>
                {refs?.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs">{r.code}</TableCell>
                    <TableCell className="text-xs">{r.referrer_user_id.slice(0, 8)}</TableCell>
                    <TableCell className="text-xs">{r.referee_email || r.referee_user_id?.slice(0, 8) || '-'}</TableCell>
                    <TableCell>{r.reward_points} pts</TableCell>
                    <TableCell><Badge variant={r.status === 'completed' ? 'default' : 'secondary'}>{r.status}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{format(new Date(r.created_at), 'MMM d')}</TableCell>
                  </TableRow>
                ))}
                {(!refs || refs.length === 0) && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No referrals yet</TableCell></TableRow>}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
};

export default AdminLoyalty;
