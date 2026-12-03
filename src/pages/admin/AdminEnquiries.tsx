import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useState } from 'react';
import { Eye, EyeOff, Trash2, MessageCircle, Search } from 'lucide-react';

const AdminEnquiries = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [readFilter, setReadFilter] = useState('all');
  const [selected, setSelected] = useState<any>(null);

  const { data: enquiries } = useQuery({
    queryKey: ['admin-enquiries'],
    queryFn: async () => {
      const { data } = await supabase.from('enquiries').select('*').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const toggleRead = useMutation({
    mutationFn: async ({ id, is_read }: { id: string; is_read: boolean }) => {
      const { error } = await supabase.from('enquiries').update({ is_read }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-enquiries'] }); },
  });

  const deleteEnquiry = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('enquiries').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-enquiries'] }); toast.success('Deleted'); setSelected(null); },
  });

  const filtered = (enquiries || []).filter(e => {
    if (search) {
      const s = search.toLowerCase();
      if (!e.name.toLowerCase().includes(s) && !e.phone.toLowerCase().includes(s) && !(e.email || '').toLowerCase().includes(s)) return false;
    }
    if (readFilter === 'read' && !e.is_read) return false;
    if (readFilter === 'unread' && e.is_read) return false;
    return true;
  });

  return (
    <>
      <Helmet><title>Enquiries | HOMSOFADECOR Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Enquiries</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search name, phone, email..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <Select value={readFilter} onValueChange={setReadFilter}>
          <SelectTrigger className="w-[130px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="unread">Unread</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead><TableHead>Phone</TableHead><TableHead>Email</TableHead>
              <TableHead>Source</TableHead><TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead className="w-28">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(e => (
              <TableRow key={e.id} className={cn(!e.is_read ? 'bg-accent/20 font-medium' : '', 'cursor-pointer')} onClick={() => { setSelected(e); if (!e.is_read) toggleRead.mutate({ id: e.id, is_read: true }); }}>
                <TableCell>{e.name}</TableCell>
                <TableCell>{e.phone}</TableCell>
                <TableCell>{e.email || '-'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{e.source_page || '-'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{format(new Date(e.created_at), 'MMM d, yyyy')}</TableCell>
                <TableCell><Badge variant={e.is_read ? 'secondary' : 'default'}>{e.is_read ? 'Read' : 'Unread'}</Badge></TableCell>
                <TableCell>
                  <div className="flex gap-1" onClick={ev => ev.stopPropagation()}>
                    <Button variant="ghost" size="icon" onClick={() => toggleRead.mutate({ id: e.id, is_read: !e.is_read })} title={e.is_read ? 'Mark unread' : 'Mark read'}>
                      {e.is_read ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <a href={`https://wa.me/${e.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                      <Button variant="ghost" size="icon"><MessageCircle className="h-4 w-4 text-green-600" /></Button>
                    </a>
                    <Button variant="ghost" size="icon" onClick={() => deleteEnquiry.mutate(e.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && <TableRow><TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No enquiries found</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>

      <Sheet open={!!selected} onOpenChange={o => { if (!o) setSelected(null); }}>
        <SheetContent>
          <SheetHeader><SheetTitle>Enquiry from {selected?.name}</SheetTitle></SheetHeader>
          {selected && (
            <div className="mt-6 space-y-4">
              <div><p className="text-xs text-muted-foreground">Phone</p><a href={`tel:${selected.phone}`} className="text-primary hover:underline">{selected.phone}</a></div>
              {selected.email && <div><p className="text-xs text-muted-foreground">Email</p><p>{selected.email}</p></div>}
              {selected.source_page && <div><p className="text-xs text-muted-foreground">Source Page</p><p>{selected.source_page}</p></div>}
              <div><p className="text-xs text-muted-foreground">Date</p><p>{format(new Date(selected.created_at), 'PPP p')}</p></div>
              <div><p className="text-xs text-muted-foreground mb-1">Message</p><p className="bg-muted p-3 rounded-lg text-sm whitespace-pre-wrap">{selected.message || 'No message'}</p></div>
              <div className="flex gap-2 pt-4">
                <a href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button className="w-full bg-green-600 hover:bg-green-700"><MessageCircle className="mr-2 h-4 w-4" /> Reply on WhatsApp</Button>
                </a>
                <Button variant="destructive" onClick={() => deleteEnquiry.mutate(selected.id)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};

const cn = (...classes: (string | boolean | undefined)[]) => classes.filter(Boolean).join(' ');

export default AdminEnquiries;
