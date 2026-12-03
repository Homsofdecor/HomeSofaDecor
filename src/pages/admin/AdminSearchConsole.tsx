import { useState } from 'react';
import { Helmet } from '@/lib/helmet-compat';
import { useQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getSearchConsoleReportFn } from '@/lib/gsc.functions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, TrendingUp, TrendingDown, MousePointerClick, Eye, Percent, BarChart3, Globe, Smartphone, Monitor, Tablet, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend, BarChart, Bar } from 'recharts';
import { format, parseISO } from 'date-fns';

type RangeKey = '7' | '28' | '90';

interface Row { key: string; clicks: number; impressions: number; ctr: number; position: number }
interface Daily { date: string; clicks: number; impressions: number }
interface Totals { clicks: number; impressions: number; ctr: number; position: number }
interface CoveragePage { path: string; url: string; seenByGoogle: boolean; impressions: number; clicks: number }
interface ApiResp {
  analytics: {
    range: { startDate: string; endDate: string; days: number };
    totals: Totals; previousTotals: Totals;
    daily: Daily[]; queries: Row[]; pages: Row[];
    devices: { key: string; clicks: number; impressions: number }[];
    countries: { key: string; clicks: number; impressions: number }[];
  };
  coverage: { submitted: number | null; indexed: number | null; pages: CoveragePage[]; sitemap: any };
}

const fmtNum = (n: number) => new Intl.NumberFormat().format(Math.round(n));
const fmtPct = (n: number) => `${(n * 100).toFixed(2)}%`;
const fmtPos = (n: number) => n ? n.toFixed(1) : '-';

const deviceIcon = (k: string) => k === 'MOBILE' ? Smartphone : k === 'TABLET' ? Tablet : Monitor;

function Delta({ curr, prev, invert }: { curr: number; prev: number; invert?: boolean }) {
  if (!prev) return <span className="text-xs text-muted-foreground">-</span>;
  const diff = ((curr - prev) / prev) * 100;
  const positive = invert ? diff < 0 : diff > 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`text-xs flex items-center gap-1 ${positive ? 'text-green-600' : 'text-red-600'}`}>
      <Icon className="h-3 w-3" />{Math.abs(diff).toFixed(1)}%
    </span>
  );
}

const AdminSearchConsole = () => {
  const [range, setRange] = useState<RangeKey>('28');
  const fetchReport = useServerFn(getSearchConsoleReportFn);

  const { data, isLoading, error } = useQuery({
    queryKey: ['gsc-analytics', range],
    queryFn: async () =>
      (await fetchReport({ data: { days: Number(range) } })) as unknown as ApiResp,
    staleTime: 5 * 60 * 1000,
  });

  return (
    <>
      <Helmet><title>Search Console - HSD Admin</title></Helmet>

      <div className="flex items-center justify-between flex-wrap gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Search className="h-6 w-6 text-primary" /> Search Console</h1>
          <p className="text-sm text-muted-foreground">Google search performance for homsofadecor.com</p>
        </div>
        <Tabs value={range} onValueChange={(v) => setRange(v as RangeKey)}>
          <TabsList>
            <TabsTrigger value="7">7 days</TabsTrigger>
            <TabsTrigger value="28">28 days</TabsTrigger>
            <TabsTrigger value="90">3 months</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {error && (
        <Card className="mb-6 border-destructive/40">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium">Could not load Search Console data</p>
              <p className="text-muted-foreground text-xs mt-1">{(error as Error).message}</p>
              <p className="text-muted-foreground text-xs mt-2">Google data has a ~2 day lag and new properties may take days before data appears.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* KPI tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Clicks', icon: MousePointerClick, val: data?.analytics.totals.clicks, prev: data?.analytics.previousTotals.clicks, fmt: fmtNum },
          { label: 'Impressions', icon: Eye, val: data?.analytics.totals.impressions, prev: data?.analytics.previousTotals.impressions, fmt: fmtNum },
          { label: 'CTR', icon: Percent, val: data?.analytics.totals.ctr, prev: data?.analytics.previousTotals.ctr, fmt: fmtPct },
          { label: 'Avg position', icon: BarChart3, val: data?.analytics.totals.position, prev: data?.analytics.previousTotals.position, fmt: fmtPos, invert: true },
        ].map((k, i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wide">{k.label}</span>
                <k.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              {isLoading ? <Skeleton className="h-7 w-20" /> : (
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-bold">{k.val !== undefined ? k.fmt(k.val) : '-'}</span>
                  {k.val !== undefined && k.prev !== undefined && <Delta curr={k.val} prev={k.prev} invert={k.invert} />}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Trend chart */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Clicks & impressions over time</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-72 w-full" /> : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={data?.analytics.daily ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => format(parseISO(d), 'MMM d')} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="clicks" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name="Clicks" />
                <Line yAxisId="right" type="monotone" dataKey="impressions" stroke="hsl(var(--secondary))" strokeWidth={2} dot={false} name="Impressions" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Queries + Pages */}
      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Top search queries</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Query</TableHead><TableHead className="text-right">Clicks</TableHead><TableHead className="text-right">Impr.</TableHead><TableHead className="text-right">Pos</TableHead></TableRow></TableHeader>
              <TableBody>
                {isLoading ? Array.from({ length: 5 }).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5" /></TableCell></TableRow>) :
                  (data?.analytics.queries ?? []).length === 0 ? <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground text-sm py-8">No query data yet</TableCell></TableRow> :
                  data!.analytics.queries.map((q, i) => (
                    <TableRow key={i}>
                      <TableCell className="font-medium max-w-xs truncate">{q.key}</TableCell>
                      <TableCell className="text-right">{fmtNum(q.clicks)}</TableCell>
                      <TableCell className="text-right">{fmtNum(q.impressions)}</TableCell>
                      <TableCell className="text-right">{fmtPos(q.position)}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Top landing pages</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Page</TableHead><TableHead className="text-right">Clicks</TableHead><TableHead className="text-right">Impr.</TableHead><TableHead className="text-right">Pos</TableHead></TableRow></TableHeader>
              <TableBody>
                {isLoading ? Array.from({ length: 5 }).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5" /></TableCell></TableRow>) :
                  (data?.analytics.pages ?? []).length === 0 ? <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground text-sm py-8">No page data yet</TableCell></TableRow> :
                  data!.analytics.pages.map((p, i) => {
                    const path = p.key.replace('https://homsofadecor.com', '') || '/';
                    return (
                      <TableRow key={i}>
                        <TableCell className="font-mono text-xs max-w-xs truncate">{path}</TableCell>
                        <TableCell className="text-right">{fmtNum(p.clicks)}</TableCell>
                        <TableCell className="text-right">{fmtNum(p.impressions)}</TableCell>
                        <TableCell className="text-right">{fmtPos(p.position)}</TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Devices + Countries */}
      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Devices</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-48 w-full" /> : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data?.analytics.devices ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="key" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="hsl(var(--primary))" name="Clicks" />
                  <Bar dataKey="impressions" fill="hsl(var(--secondary))" name="Impressions" />
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="flex gap-3 mt-3 text-xs text-muted-foreground">
              {(data?.analytics.devices ?? []).map((d) => {
                const Icon = deviceIcon(d.key);
                return <span key={d.key} className="flex items-center gap-1"><Icon className="h-3 w-3" />{d.key.toLowerCase()}: {fmtNum(d.clicks)}</span>;
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4" /> Top countries</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Country</TableHead><TableHead className="text-right">Clicks</TableHead><TableHead className="text-right">Impressions</TableHead></TableRow></TableHeader>
              <TableBody>
                {isLoading ? Array.from({ length: 4 }).map((_, i) => <TableRow key={i}><TableCell colSpan={3}><Skeleton className="h-5" /></TableCell></TableRow>) :
                  (data?.analytics.countries ?? []).length === 0 ? <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground text-sm py-8">No country data yet</TableCell></TableRow> :
                  data!.analytics.countries.map((c, i) => (
                    <TableRow key={i}>
                      <TableCell className="uppercase font-mono text-xs">{c.key}</TableCell>
                      <TableCell className="text-right">{fmtNum(c.clicks)}</TableCell>
                      <TableCell className="text-right">{fmtNum(c.impressions)}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Coverage */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Indexing coverage</CardTitle>
          {data?.coverage && (
            <p className="text-xs text-muted-foreground">
              Sitemap submitted {data.coverage.submitted ?? '-'} URLs ·
              Google reports {data.coverage.indexed ?? 0} indexed
              {data.coverage.indexed === 0 && ' (new sites can take 1-4 weeks)'}
            </p>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Page</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Impressions (90d)</TableHead><TableHead className="text-right">Clicks (90d)</TableHead></TableRow></TableHeader>
            <TableBody>
              {isLoading ? Array.from({ length: 5 }).map((_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5" /></TableCell></TableRow>) :
                (data?.coverage.pages ?? []).map((p) => (
                  <TableRow key={p.path}>
                    <TableCell className="font-mono text-xs">{p.path}</TableCell>
                    <TableCell>
                      {p.seenByGoogle
                        ? <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle2 className="h-3 w-3 mr-1" />Crawled by Google</Badge>
                        : <Badge variant="outline" className="text-muted-foreground"><AlertCircle className="h-3 w-3 mr-1" />No impressions yet</Badge>}
                    </TableCell>
                    <TableCell className="text-right">{fmtNum(p.impressions)}</TableCell>
                    <TableCell className="text-right">{fmtNum(p.clicks)}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          <p className="text-xs text-muted-foreground p-4">
            "Crawled by Google" is inferred from search-impression data. For per-URL verdicts open the URL Inspection tool in Search Console.
          </p>
        </CardContent>
      </Card>
    </>
  );
};

export default AdminSearchConsole;