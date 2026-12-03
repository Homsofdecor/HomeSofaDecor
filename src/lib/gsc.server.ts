const SITE = "https://homsofadecor.com/";
const SITE_ENC = encodeURIComponent(SITE);
const GATEWAY = "https://connector-gateway.lovable.dev/google_search_console";

type Row = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number };

function gscHeaders() {
  return {
    Authorization: `Bearer ${process.env["LOVABLE_API_KEY"] ?? ""}`,
    "X-Connection-Api-Key": process.env["GOOGLE_SEARCH_CONSOLE_API_KEY"] ?? "",
    "Content-Type": "application/json",
  };
}

const fmt = (d: Date) => d.toISOString().slice(0, 10);
function daysAgo(n: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

async function query(body: unknown): Promise<Row[]> {
  const r = await fetch(`${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/searchAnalytics/query`, {
    method: "POST",
    headers: gscHeaders(),
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`GSC ${r.status}: ${await r.text()}`);
  const j = (await r.json()) as { rows?: Row[] };
  return j.rows ?? [];
}

async function fetchRange(days: number) {
  // GSC has ~2 day data lag - end yesterday.
  const endDate = fmt(daysAgo(2));
  const startDate = fmt(daysAgo(days + 1));
  const prevEnd = fmt(daysAgo(days + 2));
  const prevStart = fmt(daysAgo(days * 2 + 1));

  const base = { startDate, endDate, rowLimit: 25000 };
  const [totalsRows, daily, queries, pages, devices, countries, prevTotals] = await Promise.all([
    query({ ...base, dimensions: [] }),
    query({ ...base, dimensions: ["date"] }),
    query({ ...base, dimensions: ["query"], rowLimit: 10 }),
    query({ ...base, dimensions: ["page"], rowLimit: 10 }),
    query({ ...base, dimensions: ["device"] }),
    query({ ...base, dimensions: ["country"], rowLimit: 5 }),
    query({ startDate: prevStart, endDate: prevEnd, dimensions: [] }),
  ]);

  const empty = { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const t = totalsRows[0] ?? empty;
  const p = prevTotals[0] ?? empty;
  const kv = (r: Row) => ({
    key: r.keys[0],
    clicks: r.clicks,
    impressions: r.impressions,
    ctr: r.ctr,
    position: r.position,
  });

  return {
    range: { startDate, endDate, days },
    totals: { clicks: t.clicks, impressions: t.impressions, ctr: t.ctr, position: t.position },
    previousTotals: { clicks: p.clicks, impressions: p.impressions, ctr: p.ctr, position: p.position },
    daily: daily.map((r) => ({ date: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
    queries: queries.map(kv),
    pages: pages.map(kv),
    devices: devices.map((r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
    countries: countries.map((r) => ({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions })),
  };
}

async function fetchCoverage(keyPages: string[]) {
  const smRes = await fetch(`${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/sitemaps`, {
    headers: gscHeaders(),
  });
  const sm = smRes.ok
    ? ((await smRes.json()) as { sitemap?: Array<Record<string, any>> })
    : { sitemap: [] as Array<Record<string, any>> };

  const endDate = fmt(daysAgo(2));
  const startDate = fmt(daysAgo(91));
  const rows = await query({ startDate, endDate, dimensions: ["page"], rowLimit: 25000 });
  const byPage = new Map(rows.map((r) => [r.keys[0], r]));

  const pages = keyPages.map((path) => {
    const full = `https://homsofadecor.com${path}`;
    const r = byPage.get(full);
    return {
      path,
      url: full,
      seenByGoogle: !!r,
      impressions: r?.impressions ?? 0,
      clicks: r?.clicks ?? 0,
    };
  });

  const contents = sm.sitemap?.[0]?.["contents"]?.[0];
  return {
    sitemap: sm.sitemap?.[0] ?? null,
    submitted: contents?.submitted ? Number(contents.submitted) : null,
    indexed: contents?.indexed ? Number(contents.indexed) : null,
    pages,
  };
}

export async function getSearchConsoleReport(days: number) {
  const [analytics, coverage] = await Promise.all([
    fetchRange(days),
    fetchCoverage(["/", "/products", "/services", "/blog", "/about-homsofadecor", "/contact", "/gallery"]),
  ]);
  return { analytics, coverage };
}
