import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const BUCKET = 'media'
const FOLDER = 'blog-fetched'
const ALLOWED_HOSTS = new Set([
  'images.unsplash.com',
  'plus.unsplash.com',
  'replicate.delivery',
  'pbxt.replicate.delivery',
  'vqvupyzaqkpkypwxmvpl.supabase.co',
])

function sanitizeSlug(s: string): string {
  return (s || 'post')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'post'
}

function extFromMime(mime: string): { ext: string; contentType: string } {
  const m = mime.toLowerCase()
  if (m.includes('png')) return { ext: 'png', contentType: 'image/png' }
  if (m.includes('webp')) return { ext: 'webp', contentType: 'image/webp' }
  if (m.includes('gif')) return { ext: 'gif', contentType: 'image/gif' }
  if (m.includes('avif')) return { ext: 'avif', contentType: 'image/avif' }
  return { ext: 'jpg', contentType: 'image/jpeg' }
}

// Mirror an external image into Storage so the URL never expires (e.g., Replicate CDN).
async function storeImage(supabase: any, url: string, slug: string): Promise<string> {
  let parsed: URL
  try { parsed = new URL(url) } catch { throw new Error('Invalid image URL') }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('Disallowed image protocol')
  const host = parsed.hostname.toLowerCase()
  if (!ALLOWED_HOSTS.has(host)) throw new Error('Disallowed image host')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host === 'localhost' || host.endsWith('.local')) {
    throw new Error('Disallowed image host')
  }
  // Already on our Storage — no need to mirror.
  if (host === 'vqvupyzaqkpkypwxmvpl.supabase.co' && parsed.pathname.includes(`/${BUCKET}/`)) {
    return url
  }
  const resp = await fetch(parsed.toString(), { redirect: 'error' })
  if (!resp.ok) throw new Error(`fetch image failed: ${resp.status}`)
  const { ext, contentType } = extFromMime(resp.headers.get('content-type') || 'image/jpeg')
  const bytes = new Uint8Array(await resp.arrayBuffer())
  const path = `${FOLDER}/${sanitizeSlug(slug)}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType, upsert: true })
  if (error) throw error
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    const token = authHeader.replace('Bearer ', '')
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!

    // Allow service role key OR validate JWT
    let supabase
    if (token === serviceRoleKey) {
      supabase = createClient(supabaseUrl, serviceRoleKey)
    } else {
      const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
      supabase = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
      const { data, error } = await supabase.auth.getClaims(token)
      if (error || !data?.claims) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
      }
    }

    const body = await req.json()
    const { title, slug, content, excerpt, featured_image, category, tags, author_name, author_bio, is_published, meta_title, meta_description, meta_keywords } = body

    if (!title || !slug) {
      return new Response(JSON.stringify({ error: 'title and slug are required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }

    // Mirror remote featured_image into Storage so ephemeral URLs (e.g., replicate.delivery) don't 404 later.
    let finalImage: string | null = featured_image || null
    if (finalImage) {
      try {
        finalImage = await storeImage(supabase, finalImage, slug)
      } catch (e) {
        console.error('storeImage failed, keeping source URL:', e)
      }
    }

    const { data, error } = await supabase.from('blog_posts').insert({
      title, slug, content: content || null, excerpt: excerpt || null,
      featured_image: finalImage, category: category || null,
      tags: tags || null, author_name: author_name || 'Shoaib Khan',
      author_bio: author_bio || null, is_published: is_published ?? false,
      published_at: is_published ? new Date().toISOString() : null,
      meta_title: meta_title || null, meta_description: meta_description || null,
      meta_keywords: meta_keywords || null,
    }).select('id').single()

    if (error) throw error

    return new Response(JSON.stringify({ id: data.id }), { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  } catch (err) {
    console.error('create-blog-post error', err)
    return new Response(JSON.stringify({ error: 'Could not create blog post.' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
  }
})
