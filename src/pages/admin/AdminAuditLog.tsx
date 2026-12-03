import { Helmet } from '@/lib/helmet-compat';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { Eye } from 'lucide-react';

const AdminAuditLog = () => {
  const [selected, setSelected] = useState<any | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ['admin-audit-log'],
    queryFn: async () => {
      const { data } = await supabase.from('admin_audit_log').select('*').order('created_at', { ascending: false }).limit(200);
      return data || [];
    },
  });

  return (
    <>
      <Helmet><title>Audit Log | HOMSOFADECOR Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Admin Audit Log</h1>
      <p className="text-sm text-muted-foreground mb-4">Last 200 entries - admin actions, plus broken links (404s) and page errors hit by real visitors, shown in red.</p>
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead><TableHead>Who</TableHead><TableHead>Action</TableHead><TableHead>Entity</TableHead><TableHead>Details</TableHead><TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">Loading…</TableCell></TableRow>}
            {!isLoading && data?.length === 0 && <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No entries yet.</TableCell></TableRow>}
            {data?.map(r => (
              <TableRow key={r.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelected(r)}>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{format(new Date(r.created_at), 'dd MMM HH:mm')}</TableCell>
                <TableCell className="text-xs">{r.user_email || '-'}</TableCell>
                <TableCell>
                  <Badge variant={r.action?.startsWith('client_') ? 'destructive' : 'secondary'} className="text-[10px]">
                    {r.action}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs">{r.entity_type || '-'} {r.entity_id ? <span className="text-muted-foreground">({r.entity_id.slice(0, 8)})</span> : null}</TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-md truncate">{r.details ? JSON.stringify(r.details) : '-'}</TableCell>
                <TableCell><Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelected(r); }}><Eye className="h-4 w-4" /></Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              Audit Entry
              {selected && <Badge variant="secondary" className="text-[10px]">{selected.action}</Badge>}
            </DialogTitle>
            <DialogDescription>
              {selected && format(new Date(selected.created_at), 'EEEE, dd MMM yyyy • HH:mm:ss')}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs uppercase text-muted-foreground mb-1">User</div>
                  <div className="font-medium">{selected.user_email || 'System'}</div>
                  {selected.user_id && <div className="text-xs text-muted-foreground font-mono break-all">{selected.user_id}</div>}
                </div>
                <div>
                  <div className="text-xs uppercase text-muted-foreground mb-1">Entity</div>
                  <div className="font-medium">{selected.entity_type || '-'}</div>
                  {selected.entity_id && <div className="text-xs text-muted-foreground font-mono break-all">{selected.entity_id}</div>}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground mb-1">Details</div>
                {selected.details ? (
                  <pre className="bg-muted rounded-md p-3 text-xs overflow-x-auto whitespace-pre-wrap break-words border">
                    {JSON.stringify(selected.details, null, 2)}
                  </pre>
                ) : (
                  <div className="text-muted-foreground italic">No additional details</div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminAuditLog;