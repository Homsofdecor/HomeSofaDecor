import { Helmet } from '@/lib/helmet-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useState, useRef, useCallback } from 'react';
import { Upload, Trash2, Copy, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const FOLDERS = ['all', 'products', 'blog', 'gallery', 'general'] as const;

const AdminMedia = () => {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState<string>('all');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const { data: media } = useQuery({
    queryKey: ['admin-media', folder],
    queryFn: async () => {
      let q = supabase.from('media_library').select('*').order('uploaded_at', { ascending: false });
      if (folder !== 'all') q = q.eq('folder', folder);
      const { data } = await q;
      return data || [];
    },
  });

  const uploadFiles = useCallback(async (files: FileList | File[]) => {
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const ts = Date.now();
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '-');
        const path = `${folder === 'all' ? 'general' : folder}/${ts}-${safeName}`;
        const { error: uploadErr } = await supabase.storage.from('media').upload(path, file);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from('media').getPublicUrl(path);
        const { error: insertErr } = await supabase.from('media_library').insert({
          url: urlData.publicUrl, filename: file.name, file_size: file.size,
          folder: folder === 'all' ? 'general' : folder, alt_text: file.name.replace(/\.[^.]+$/, ''),
        });
        if (insertErr) throw insertErr;
      }
      qc.invalidateQueries({ queryKey: ['admin-media'] });
      toast.success('Uploaded');
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  }, [folder, qc]);

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('media_library').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-media'] }); toast.success('Deleted'); },
  });

  const updateAlt = useMutation({
    mutationFn: async ({ id, alt_text }: { id: string; alt_text: string }) => {
      const { error } = await supabase.from('media_library').update({ alt_text }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-media'] }),
  });

  const copyUrl = (url: string) => { navigator.clipboard.writeText(url); toast.success('URL copied'); };

  const handleDrop = (e: React.DragEvent) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files); };

  const formatSize = (bytes: number | null) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
      <Helmet><title>Media Library | HOMSOFADECOR Admin</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-6">Media Library</h1>

      <Tabs value={folder} onValueChange={setFolder} className="mb-6">
        <TabsList>{FOLDERS.map(f => <TabsTrigger key={f} value={f} className="capitalize">{f}</TabsTrigger>)}</TabsList>
      </Tabs>

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 transition-colors cursor-pointer ${dragOver ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}`}
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{uploading ? 'Uploading...' : 'Drag & drop or click to upload'}</p>
        <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={e => { if (e.target.files?.length) uploadFiles(e.target.files); e.target.value = ''; }} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {media?.map(m => (
          <div key={m.id} className="border rounded-lg overflow-hidden bg-card">
            <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
              <OptimizedImage src={m.url} fallback={PLACEHOLDER_IMAGES.productDefault} alt={m.alt_text || ''} className="h-full w-full object-cover" />
            </div>
            <div className="p-3 space-y-2">
              <p className="text-xs font-medium truncate">{m.filename}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{formatSize(m.file_size)}</span>
                <Badge variant="secondary" className="text-xs capitalize">{m.folder}</Badge>
              </div>
              <Input
                placeholder="Alt text" value={m.alt_text || ''} className="text-xs h-7"
                onChange={e => updateAlt.mutate({ id: m.id, alt_text: e.target.value })}
              />
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copyUrl(m.url)}><Copy className="h-3 w-3" /></Button>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteMutation.mutate(m.id)}><Trash2 className="h-3 w-3 text-destructive" /></Button>
              </div>
            </div>
          </div>
        ))}
        {(!media || media.length === 0) && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-30" />
            <p>No media found. Upload some images!</p>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminMedia;
