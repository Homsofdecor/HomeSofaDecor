import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const SITE = 'https://homsofadecor.com/'
const SITE_ENC = encodeURIComponent(SITE)
const GATEWAY = 'https://connector-gateway.lovable.dev/google_search_console'

function gscHeaders() {
  return {
    Authorization: `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`,
    'X-Connection-Api-Key': Deno.env.get('GOOGLE_SEARCH_CONSOLE_API_KEY') ?? '',
    'Content-Type': 'application/json',
  }
}

function fmt(d: Date) { return d.toISOString().slice(0, 10) }
function daysAgo(n: number) { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return d }

async function query(body: unknown) {
  const r = await fetch(`${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/searchAnalytics/query`, {
    method: 'POST', headers: gscHeaders(), body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(`GSC ${r.status}: ${await r.text()}`)
  const j = await r.json()
  return (j.rows ?? []) as Array<{ keys: string[]; clicks: number; impressions: number; ctr: number; position: number }>
}

async function fetchRange(days: number) {
  // GSC has ~2 day data lag — end yesterday
  const endDate = fmt(daysAgo(2))
  const startDate = fmt(daysAgo(days + 1))
  const prevEnd = fmt(daysAgo(days + 2))
  const prevStart = fmt(daysAgo(days * 2 + 1))

  const base = { startDate, endDate, rowLimit: 25000 }
  const [totalsRows, daily, queries, pages, devices, countries, prevTotals] = await Promise.all([
    query({ ...base, dimensions: [] }),
    query({ ...base, dimensions: ['date'] }),
    query({ ...base, dimensions: ['query'], rowLimit: 10 }),
    query({ ...base, dimensions: ['page'], rowLimit: 10 }),
    query({ ...base, dimensions: ['device'] }),
    query({ ...base, dimensions: ['country'], rowLimit: 5 }),
    query({ startDate: prevStart, endDate: prevEnd, dimensions: [] }),
  ])

  const t = totalsRows[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 }
  const p = prevTotals[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 }

  return {
    range: { startDate, endDate, days },
    totals: { clicks: t.clicks, impressions: t.impressions, ctr: t.ctr, position: t.position },
    previousTotals: { clicks: p.clicks, impressions: p.impressions, ctr: p.ctr, position: p.position },
    daily: daily.map(r => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
    queries: queries.map(r => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
    pages: pages.map(r => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
    devices: devices.map(r => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
    countries: countries.map(r => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
  }
}

async function fetchCoverage(keyPages: string[]) {
  // Sitemap status
  const smRes = await fetch(`${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/sitemaps`, { headers: gscHeaders() })
  const sm = smRes.ok ? await smRes.json() : { sitemap: [] }

  // Per-page presence proxy: did each key URL receive impressions in the last 90 days?
  const endDate = fmt(daysAgo(2))
  const startDate = fmt(daysAgo(91))
  const rows = await query({ startDate, endDate, dimensions: ['page'], rowLimit: 25000 })
  const byPage = new Map(rows.map(r => [r.keys[0], r]))

  const pages = keyPages.map(path => {
    const full = `https://homsofadecor.com${path}`
    const r = byPage.get(full)
    return {
      path,
      url: full,
      seenByGoogle: !!r,
      impressions: r?.impressions ?? 0,
      clicks: r?.clicks ?? 0,
    }
  })

  const submitted = sm.sitemap?.[0]?.contents?.[0]?.submitted ? Number(sm.sitemap[0].contents[0].submitted) : null
  const indexed = sm.sitemap?.[0]?.contents?.[0]?.indexed ? Number(sm.sitemap[0].contents[0].indexed) : null

  return {
    sitemap: sm.sitemap?.[0] ?? null,
    submitted, indexed,
    pages,
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  try {
    // Admin gate
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace(/^Bearer\s+/i, '')
    if (!token) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    })
    const { data: userData } = await supabase.auth.getUser(token)
    const user = userData?.user
    if (!user) return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: isAdmin } = await admin.rpc('has_role', { _user_id: user.id, _role: 'admin' })
    if (!isAdmin) return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })

    const url = new URL(req.url)
    const range = url.searchParams.get('range') ?? '28'
    const days = Math.min(Math.max(parseInt(range, 10) || 28, 1), 90)

    const [analytics, coverage] = await Promise.all([
      fetchRange(days),
      fetchCoverage(['/', '/products', '/services', '/blog', '/about', '/contact', '/gallery']),
    ])

    return new Response(JSON.stringify({ analytics, coverage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=300' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: String((e as Error).message ?? e) }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})