"use client";

import dynamic from 'next/dynamic';
import { Helmet } from '@/lib/helmet-compat';
import { useParams, useNavigate, Link } from '@/lib/router-compat';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { toast } from 'sonner';
import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, ChevronDown, ExternalLink, Save } from 'lucide-react';
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
import 'react-quill-new/dist/quill.snow.css';
import OptimizedImage from '@/components/OptimizedImage';
import { PLACEHOLDER_IMAGES } from '@/lib/placeholders';

const CATEGORIES = ['Sofa Guides', 'Interior Design Tips', 'Upholstery', 'Buying Guides', 'Home Decor', 'Industry News'];

const quillModules = {
  toolbar: [
    [{ header: [2, 3, 4, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'blockquote', 'code-block'],
    [{ align: [] }],
    ['clean'],
  ],
};

interface FormState {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  category: string;
  tags: string;
  author_name: string;
  author_bio: string;
  is_published: boolean;
  published_at: string;
  meta_title: string;
  meta_description: string;
  meta_keywords: string;
}

const defaultForm: FormState = {
  title: '', slug: '', content: '', excerpt: '', featured_image: '', category: '',
  tags: '', author_name: 'Shoaib Khan',
  author_bio: 'Founder of HOMSOFADECOR with 10+ years of experience in furniture manufacturing and interior design in Bengaluru.',
  is_published: false, published_at: new Date().toISOString().split('T')[0],
  meta_title: '', meta_description: '', meta_keywords: '',
};

const AdminBlogEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [form, setForm] = useState<FormState>(defaultForm);
  const [seoOpen, setSeoOpen] = useState(false);
  const isDirty = useRef(false);
  const lastSaved = useRef<string>('');

  const isEditing = !!id;

  const { data: existingPost, isLoading } = useQuery({
    queryKey: ['admin-blog-post', id],
    queryFn: async () => {
      const { data } = await supabase.from('blog_posts').select('*').eq('id', id!).single();
      return data;
    },
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingPost) {
      setForm({
        title: existingPost.title,
        slug: existingPost.slug,
        content: existingPost.content || '',
        excerpt: existingPost.excerpt || '',
        featured_image: existingPost.featured_image || '',
        category: existingPost.category || '',
        tags: existingPost.tags?.join(', ') || '',
        author_name: existingPost.author_name || 'Shoaib Khan',
        author_bio: existingPost.author_bio || defaultForm.author_bio,
        is_published: existingPost.is_published || false,
        published_at: existingPost.published_at ? existingPost.published_at.split('T')[0] : defaultForm.published_at,
        meta_title: existingPost.meta_title || '',
        meta_description: existingPost.meta_description || '',
        meta_keywords: existingPost.meta_keywords || '',
      });
      lastSaved.current = JSON.stringify(existingPost);
    }
  }, [existingPost]);

  const updateField = useCallback(<K extends keyof FormState>(key: K, value: FormState[K]) => {
    isDirty.current = true;
    setForm(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !isEditing) {
        next.slug = (value as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
      return next;
    });
  }, [isEditing]);

  const buildPayload = useCallback(() => {
    const tagsArr = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : null;
    const excerpt = form.excerpt || (form.content ? form.content.replace(/<[^>]+>/g, '').substring(0, 300) : '');
    return {
      title: form.title,
      slug: form.slug,
      content: form.content,
      excerpt,
      featured_image: form.featured_image || null,
      category: form.category || null,
      tags: tagsArr,
      author_name: form.author_name,
      author_bio: form.author_bio,
      is_published: form.is_published,
      published_at: form.is_published ? new Date(form.published_at).toISOString() : null,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      meta_keywords: form.meta_keywords || null,
    };
  }, [form]);

  const saveMutation = useMutation({
    mutationFn: async (publish?: boolean) => {
      const payload = buildPayload();
      if (publish !== undefined) {
        payload.is_published = publish;
        if (publish) payload.published_at = new Date().toISOString();
      }
      if (isEditing) {
        const { error } = await supabase.from('blog_posts').update(payload).eq('id', id!);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from('blog_posts').insert(payload).select('id').single();
        if (error) throw error;
        navigate(`/admin/blog/edit/${data.id}`, { replace: true });
      }
      isDirty.current = false;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-blog'] }); toast.success('Saved!'); },
    onError: (e: Error) => toast.error(e.message || 'Failed to save'),
  });

  // Auto-save every 60s
  useEffect(() => {
    if (!isEditing) return;
    const interval = setInterval(() => {
      if (isDirty.current) {
        saveMutation.mutate(undefined);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [isEditing]);

  if (isLoading) return <div className="p-8 text-center text-muted-foreground">Loading...</div>;

  return (
    <>
      <Helmet><title>{isEditing ? 'Edit Post' : 'New Post'} | HOMSOFADECOR Admin</title></Helmet>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild><Link to="/admin/blog"><ArrowLeft className="h-4 w-4" /></Link></Button>
          <h1 className="font-heading text-2xl font-bold text-foreground">{isEditing ? 'Edit Post' : 'New Post'}</h1>
        </div>
        <div className="flex gap-2">
          {form.slug && (
            <Button variant="outline" size="sm" onClick={() => window.open(`/blog/${form.slug}`, '_blank')}>
              <ExternalLink className="mr-2 h-4 w-4" /> Preview
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => saveMutation.mutate(false)} disabled={saveMutation.isPending}>
            <Save className="mr-2 h-4 w-4" /> Save Draft
          </Button>
          <Button size="sm" onClick={() => saveMutation.mutate(true)} disabled={saveMutation.isPending}>
            Publish
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Main Editor */}
        <div className="space-y-6">
          <div>
            <Label htmlFor="title">Title *</Label>
            <Input id="title" placeholder="Post title" value={form.title} onChange={e => updateField('title', e.target.value)} required className="mt-1" />
          </div>

          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" placeholder="post-slug" value={form.slug} onChange={e => updateField('slug', e.target.value)} className="mt-1" />
          </div>

          <div>
            <Label>Content</Label>
            <div className="mt-1 [&_.ql-editor]:min-h-[300px] [&_.ql-toolbar]:rounded-t-md [&_.ql-container]:rounded-b-md [&_.ql-toolbar]:border-input [&_.ql-container]:border-input">
              <ReactQuill theme="snow" value={form.content} onChange={v => updateField('content', v)} modules={quillModules} />
            </div>
          </div>

          <div>
            <Label htmlFor="excerpt">Excerpt (max 300 chars)</Label>
            <Textarea id="excerpt" placeholder="Brief summary..." value={form.excerpt} onChange={e => updateField('excerpt', e.target.value)} maxLength={300} rows={3} className="mt-1" />
            <p className="text-xs text-muted-foreground mt-1">{form.excerpt.length}/300 - Leave empty to auto-generate from content</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <Label>Published</Label>
              <Switch checked={form.is_published} onCheckedChange={v => updateField('is_published', v)} />
            </div>
            <div>
              <Label htmlFor="published_at">Publish Date</Label>
              <Input id="published_at" type="date" value={form.published_at} onChange={e => updateField('published_at', e.target.value)} className="mt-1" />
            </div>
          </div>

          {/* Featured Image */}
          <div className="border rounded-lg p-4 space-y-3">
            <Label htmlFor="featured_image">Featured Image</Label>
            <Input id="featured_image" placeholder="Image URL" value={form.featured_image} onChange={e => updateField('featured_image', e.target.value)} />
            {form.featured_image && (
              <OptimizedImage src={form.featured_image} fallback={PLACEHOLDER_IMAGES.blogDefault} alt="Preview" className="w-full rounded aspect-video object-cover" />
            )}
          </div>

          {/* Category */}
          <div className="border rounded-lg p-4 space-y-3">
            <Label>Category</Label>
            <Select value={form.category} onValueChange={v => updateField('category', v)}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div className="border rounded-lg p-4 space-y-3">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input id="tags" placeholder="sofa, buying guide, tips" value={form.tags} onChange={e => updateField('tags', e.target.value)} />
          </div>

          {/* Author */}
          <div className="border rounded-lg p-4 space-y-3">
            <Label htmlFor="author_name">Author Name</Label>
            <Input id="author_name" value={form.author_name} onChange={e => updateField('author_name', e.target.value)} />
            <Label htmlFor="author_bio">Author Bio</Label>
            <Textarea id="author_bio" value={form.author_bio} onChange={e => updateField('author_bio', e.target.value)} rows={3} />
          </div>

          {/* SEO */}
          <Collapsible open={seoOpen} onOpenChange={setSeoOpen}>
            <CollapsibleTrigger className="flex items-center justify-between w-full border rounded-lg p-4 hover:bg-muted/50">
              <span className="font-medium text-sm">SEO Settings</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${seoOpen ? 'rotate-180' : ''}`} />
            </CollapsibleTrigger>
            <CollapsibleContent className="border border-t-0 rounded-b-lg p-4 space-y-3">
              <div>
                <Label htmlFor="meta_title">Meta Title</Label>
                <Input id="meta_title" value={form.meta_title} onChange={e => updateField('meta_title', e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="meta_description">Meta Description</Label>
                <Textarea id="meta_description" value={form.meta_description} onChange={e => updateField('meta_description', e.target.value)} rows={2} className="mt-1" />
              </div>
              <div>
                <Label htmlFor="meta_keywords">Meta Keywords</Label>
                <Input id="meta_keywords" value={form.meta_keywords} onChange={e => updateField('meta_keywords', e.target.value)} className="mt-1" />
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </>
  );
};

export default AdminBlogEditor;
