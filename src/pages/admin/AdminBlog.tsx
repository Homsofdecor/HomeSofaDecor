import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { format } from 'date-fns';

const AdminBlog = () => {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const { data: posts } = useQuery({
    queryKey: ['admin-blog'],
    queryFn: async () => {
      const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
      return data || [];
    },
  });

  const categories = useMemo(() => {
    const cats = new Set<string>();
    posts?.forEach(p => { if (p.category) cats.add(p.category); });
    return Array.from(cats).sort();
  }, [posts]);

  const filtered = useMemo(() => {
    return (posts || []).filter(p => {
      if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter === 'published' && !p.is_published) return false;
      if (statusFilter === 'draft' && p.is_published) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      return true;
    });
  }, [posts, search, statusFilter, categoryFilter]);

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await supabase.from('blog_posts').delete().in('id', ids);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-blog'] }); setSelected(new Set()); toast.success('Deleted'); },
  });

  const togglePublishMutation = useMutation({
    mutationFn: async ({ ids, publish }: { ids: string[]; publish: boolean }) => {
      const { error } = await supabase.from('blog_posts').update({
        is_published: publish,
        published_at: publish ? new Date().toISOString() : null,
      }).in('id', ids);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-blog'] }); setSelected(new Set()); toast.success('Updated'); },
  });

  const toggleSelect = (id: string) => {
    setSelected(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(p => p.id)));
  };

  return (
    <>
      <Helmet><title>Manage Blog | HOMSOFADECOR Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Blog Posts</h1>
        <Button asChild><Link to="/admin/blog/new"><Plus className="mr-2 h-4 w-4" /> New Post</Link></Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <Input placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)} className="max-w-xs" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue placeholder="Category" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Bulk Actions */}
      {selected.size > 0 && (
        <div className="flex items-center gap-2 mb-4 p-3 bg-muted rounded-md">
          <span className="text-sm text-muted-foreground">{selected.size} selected</span>
          <Button variant="outline" size="sm" onClick={() => togglePublishMutation.mutate({ ids: Array.from(selected), publish: true })}>Publish</Button>
          <Button variant="outline" size="sm" onClick={() => togglePublishMutation.mutate({ ids: Array.from(selected), publish: false })}>Unpublish</Button>
          <Button variant="destructive" size="sm" onClick={() => deleteMutation.mutate(Array.from(selected))}>Delete</Button>
        </div>
      )}

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"><Checkbox checked={filtered.length > 0 && selected.size === filtered.length} onCheckedChange={toggleAll} /></TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="w-32">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map(p => (
              <TableRow key={p.id}>
                <TableCell><Checkbox checked={selected.has(p.id)} onCheckedChange={() => toggleSelect(p.id)} /></TableCell>
                <TableCell className="font-medium">{p.title}</TableCell>
                <TableCell>
                  <Badge variant={p.is_published ? 'default' : 'outline'}>{p.is_published ? 'Published' : 'Draft'}</Badge>
                </TableCell>
                <TableCell>{p.category || '-'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{p.published_at ? format(new Date(p.published_at), 'MMM d, yyyy') : '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" asChild><Link to={`/admin/blog/edit/${p.id}`}><Pencil className="h-4 w-4" /></Link></Button>
                    <Button variant="ghost" size="icon" onClick={() => togglePublishMutation.mutate({ ids: [p.id], publish: !p.is_published })}>
                      {p.is_published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate([p.id])}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No posts found</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
};

export default AdminBlog;
