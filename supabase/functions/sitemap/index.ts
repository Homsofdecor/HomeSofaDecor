import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const BASE_URL = 'https://homsofadecor.com'

const today = () => new Date().toISOString().split('T')[0]
const lastmod = (value?: string | null) => (value && value.length >= 10 ? value.slice(0, 10) : today())

const landingPages = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/products', priority: '0.9', changefreq: 'daily' },
  { loc: '/blog', priority: '0.7', changefreq: 'weekly' },
  { loc: '/services', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/custom-sofa-manufacturing', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/sofa-upholstery', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/commercial-upholstery', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/interior-work', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/car-seat-upholstery', priority: '0.7', changefreq: 'monthly' },
  { loc: '/services/wood-polishing', priority: '0.8', changefreq: 'monthly' },
  { loc: '/sofas-in-bengaluru', priority: '0.8', changefreq: 'monthly' },
  { loc: '/custom-sofas-bengaluru', priority: '0.8', changefreq: 'monthly' },
  { loc: '/sofa-upholstery-bengaluru', priority: '0.8', changefreq: 'monthly' },
  { loc: '/sofa-sets-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/wooden-sofa-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/recliner-sofa-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/sofa-cum-bed-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/l-shape-sofa-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/custom-sofa-manufacturers-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/sofa-shop-hbr-layout', priority: '0.8', changefreq: 'monthly' },
  { loc: '/sofa-delivery-bangalore-areas', priority: '0.7', changefreq: 'monthly' },
  { loc: '/sofa-set-price-bengaluru', priority: '0.9', changefreq: 'monthly' },
  { loc: '/book-showroom-visit', priority: '0.7', changefreq: 'monthly' },
  { loc: '/request-quote', priority: '0.7', changefreq: 'monthly' },
  { loc: '/about-homsofadecor', priority: '0.7', changefreq: 'monthly' },
  { loc: '/shoaib-khan-founder', priority: '0.6', changefreq: 'monthly' },
  { loc: '/our-craftsmanship', priority: '0.7', changefreq: 'monthly' },
  { loc: '/customer-reviews', priority: '0.6', changefreq: 'monthly' },
]

function urlXml(entry: { loc: string; lastmod?: string; changefreq: string; priority: string }) {
  const path = entry.loc.length > 1 ? entry.loc.replace(/\/+$/, '') : entry.loc
  return `
  <url>
    <loc>${BASE_URL}${path}</loc>
    <lastmod>${entry.lastmod || today()}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const [productsRes, categoriesRes, blogRes, redirectsRes] = await Promise.all([
      supabase.from('products').select('slug, updated_at').eq('is_active', true),
      supabase.from('categories').select('slug, created_at').eq('is_active', true),
      supabase.from('blog_posts').select('slug, updated_at, published_at').eq('is_published', true),
      supabase.from('slug_redirects').select('entity_type, old_slug'),
    ])

    // See src/lib/sitemap.server.ts for why this matters: `.data || []`
    // alone swallows a query failure into an empty array with zero signal,
    // which is how this sitemap shipped only 28 static URLs while every
    // product/category/blog post silently vanished. Keep this edge function
    // and the TanStack route in sync if either changes.
    const sources = [
      ['products', productsRes], ['categories', categoriesRes],
      ['blog_posts', blogRes], ['slug_redirects', redirectsRes],
    ] as const
    for (const [name, res] of sources) {
      if (res.error) console.error(`[sitemap] ${name} query failed:`, res.error.message)
    }
    if (productsRes.error && categoriesRes.error && blogRes.error) {
      throw new Error(
        `[sitemap] all dynamic sources failed - products: ${productsRes.error.message}, ` +
        `categories: ${categoriesRes.error.message}, blog_posts: ${blogRes.error.message}`
      )
    }

    const redirects = redirectsRes.data || []
    const redirectedProducts = new Set(redirects.filter(r => r.entity_type === 'product').map(r => r.old_slug))
    const redirectedCategories = new Set(redirects.filter(r => r.entity_type === 'category').map(r => r.old_slug))
    const redirectedBlogs = new Set(redirects.filter(r => r.entity_type === 'blog' || r.entity_type === 'blog_post').map(r => r.old_slug))

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`

    for (const page of landingPages) xml += urlXml(page)

    for (const cat of categoriesRes.data || []) {
      if (!cat.slug || redirectedCategories.has(cat.slug)) continue
      xml += urlXml({ loc: `/category/${cat.slug}`, lastmod: lastmod(cat.created_at), changefreq: 'weekly', priority: '0.8' })
    }

    for (const prod of productsRes.data || []) {
      if (!prod.slug || redirectedProducts.has(prod.slug)) continue
      xml += urlXml({ loc: `/products/${prod.slug}`, lastmod: lastmod(prod.updated_at), changefreq: 'weekly', priority: '0.7' })
    }

    for (const post of blogRes.data || []) {
      if (!post.slug || redirectedBlogs.has(post.slug)) continue
      xml += urlXml({ loc: `/blog/${post.slug}`, lastmod: lastmod(post.updated_at || post.published_at), changefreq: 'monthly', priority: '0.6' })
    }

    xml += `
</urlset>`

    return new Response(xml, {
      headers: { ...corsHeaders, 'Content-Type': 'application/xml' },
    })
  } catch (error) {
    console.error('[sitemap] generation failed:', error instanceof Error ? error.message : error)
    return new Response('Error generating sitemap', { status: 500, headers: corsHeaders })
  }
})
