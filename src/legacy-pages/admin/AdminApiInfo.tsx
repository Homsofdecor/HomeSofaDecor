import { Helmet } from '@/lib/helmet-compat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.VITE_SUPABASE_URL ?? '';

const AdminApiInfo = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const CopyBtn = ({ text, id }: { text: string; id: string }) => (
    <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-8 w-8" onClick={() => copyToClipboard(text, id)}>
      {copiedId === id ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
    </Button>
  );

  const curlExample = `curl -X POST '${SUPABASE_URL}/rest/v1/blog_posts' \\
  -H "apikey: YOUR_ANON_KEY" \\
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Prefer: return=representation" \\
  -d '{
    "title": "My Blog Post",
    "slug": "my-blog-post",
    "content": "<p>Blog content here...</p>",
    "excerpt": "Short excerpt",
    "featured_image": "https://example.com/image.jpg",
    "author_name": "Shoaib Khan",
    "category": "Interior Design",
    "tags": ["sofas", "interior"],
    "is_published": true,
    "published_at": "${new Date().toISOString()}",
    "meta_title": "My Blog Post | HOMSOFADECOR",
    "meta_description": "Blog post description for SEO"
  }'`;

  const gasExample = `function createBlogPost() {
  var SUPABASE_URL = '${SUPABASE_URL}';
  var SERVICE_ROLE_KEY = 'YOUR_SERVICE_ROLE_KEY'; // Keep secret!

  var payload = {
    title: 'My Blog Post',
    slug: 'my-blog-post-' + Date.now(),
    content: '<p>Blog content here...</p>',
    excerpt: 'Short excerpt for listing page',
    featured_image: 'https://example.com/image.jpg',
    author_name: 'Shoaib Khan',
    author_bio: 'Founder of HOMSOFADECOR',
    category: 'Interior Design',
    tags: ['sofas', 'interior'],
    is_published: true,
    published_at: new Date().toISOString(),
    meta_title: 'My Blog Post | HOMSOFADECOR',
    meta_description: 'SEO description here',
    meta_keywords: 'keyword1, keyword2'
  };

  var options = {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'apikey': SERVICE_ROLE_KEY,
      'Authorization': 'Bearer ' + SERVICE_ROLE_KEY,
      'Prefer': 'return=representation'
    },
    payload: JSON.stringify(payload)
  };

  var response = UrlFetchApp.fetch(
    SUPABASE_URL + '/rest/v1/blog_posts',
    options
  );

  Logger.log('Response: ' + response.getContentText());
}`;

  const publishUrl = `https://homsofadecor.com/api/public/blog-publish`;

  const tokenCurl = `curl -X POST '${publishUrl}' \\
  -H "x-publish-token: YOUR_BLOG_PUBLISH_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "My Blog Post",
    "slug": "my-blog-post",
    "content": "<p>Blog content here...</p>",
    "excerpt": "Short excerpt",
    "featured_image": "https://replicate.delivery/xyz/image.png",
    "author_name": "Shoaib Khan",
    "category": "Interior Design",
    "tags": ["sofas", "interior"],
    "is_published": true,
    "meta_title": "My Blog Post | HOMSOFADECOR",
    "meta_description": "Blog post description for SEO"
  }'`;

  const tokenProbe = `curl -X POST '${publishUrl}' \\
  -H "x-publish-token: YOUR_BLOG_PUBLISH_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"probe": true}'`;

  const tokenGas = `function publishBlogPost() {
  var ENDPOINT = '${publishUrl}';
  var TOKEN = 'YOUR_BLOG_PUBLISH_TOKEN'; // Keep secret!

  var payload = {
    title: 'My Blog Post',
    slug: 'my-blog-post-' + Date.now(),
    content: '<p>Blog content here...</p>',
    excerpt: 'Short excerpt for listing page',
    featured_image: 'https://replicate.delivery/xyz/image.png',
    author_name: 'Shoaib Khan',
    category: 'Interior Design',
    tags: ['sofas', 'interior'],
    is_published: true,
    meta_title: 'My Blog Post | HOMSOFADECOR',
    meta_description: 'SEO description here'
  };

  var response = UrlFetchApp.fetch(ENDPOINT, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-publish-token': TOKEN },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  Logger.log('Status: ' + response.getResponseCode());
  Logger.log('Response: ' + response.getContentText());
}`;

  return (
    <>
      <Helmet><title>API Info | Admin - HOMSOFADECOR</title></Helmet>
      <h1 className="font-heading text-2xl font-bold text-foreground mb-1">Blog API Documentation</h1>
      <p className="text-muted-foreground mb-6">Use these details to create blog posts from Google Apps Script or any external service.</p>

      <div className="space-y-6 max-w-4xl">
        {/* Token-based Publish Endpoint */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Token-based Publish Endpoint (Recommended)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Simpler auth (single token instead of the service role key) and automatically mirrors any remote <code className="font-mono text-xs">featured_image</code> URL (e.g. Replicate) into permanent Storage so the image never expires.
            </p>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Endpoint</p>
              <div className="relative">
                <code className="block bg-muted p-3 rounded text-sm font-mono break-all">{publishUrl}</code>
                <CopyBtn text={publishUrl} id="publish-url" />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Method</p>
              <code className="bg-muted px-2 py-1 rounded text-sm font-mono">POST</code>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Required header</p>
              <code className="bg-muted px-2 py-1 rounded text-sm font-mono">x-publish-token: YOUR_BLOG_PUBLISH_TOKEN</code>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm text-blue-900">
              The token is stored as the <strong>BLOG_PUBLISH_TOKEN</strong> backend secret. Rotate it from Project Settings → Secrets if it leaks.
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Test the endpoint (probe)</p>
              <div className="relative">
                <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto whitespace-pre">{tokenProbe}</pre>
                <CopyBtn text={tokenProbe} id="token-probe" />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">curl example</p>
              <div className="relative">
                <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto whitespace-pre">{tokenCurl}</pre>
                <CopyBtn text={tokenCurl} id="token-curl" />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Google Apps Script example</p>
              <div className="relative">
                <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto whitespace-pre">{tokenGas}</pre>
                <CopyBtn text={tokenGas} id="token-gas" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="pt-2">
          <h2 className="font-heading text-xl font-semibold text-foreground mb-1">Direct REST Endpoint (Advanced)</h2>
          <p className="text-sm text-muted-foreground">Uses the Supabase REST API with the service role key. Use only if you need raw table access.</p>
        </div>

        {/* API Endpoint */}
        <Card>
          <CardHeader><CardTitle className="text-lg">API Endpoint</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Base URL</p>
              <div className="relative">
                <code className="block bg-muted p-3 rounded text-sm font-mono break-all">{SUPABASE_URL}/rest/v1/blog_posts</code>
                <CopyBtn text={`${SUPABASE_URL}/rest/v1/blog_posts`} id="url" />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Method</p>
              <code className="bg-muted px-2 py-1 rounded text-sm font-mono">POST</code>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 text-sm text-yellow-800">
              <strong>⚠️ Important:</strong> Use the <strong>Service Role Key</strong> (not anon key) for the Authorization header. The service role key bypasses Row Level Security and allows inserts. Keep it secret - never expose it in client-side code.
            </div>
          </CardContent>
        </Card>

        {/* Table Structure */}
        <Card>
          <CardHeader><CardTitle className="text-lg">blog_posts Table Structure</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium text-foreground">Field</th>
                    <th className="text-left py-2 pr-4 font-medium text-foreground">Type</th>
                    <th className="text-left py-2 font-medium text-foreground">Required</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  {[
                    ['title', 'text', 'Yes'],
                    ['slug', 'text', 'Yes (unique)'],
                    ['content', 'text', 'No'],
                    ['excerpt', 'text', 'No'],
                    ['featured_image', 'text (URL)', 'No'],
                    ['author_name', 'text', 'No (default: Shoaib Khan)'],
                    ['author_bio', 'text', 'No'],
                    ['category', 'text', 'No'],
                    ['tags', 'text[]', 'No'],
                    ['is_published', 'boolean', 'No (default: false)'],
                    ['published_at', 'timestamp', 'No'],
                    ['meta_title', 'text', 'No'],
                    ['meta_description', 'text', 'No'],
                    ['meta_keywords', 'text', 'No'],
                  ].map(([field, type, req]) => (
                    <tr key={field} className="border-b border-border">
                      <td className="py-2 pr-4 font-mono text-xs">{field}</td>
                      <td className="py-2 pr-4">{type}</td>
                      <td className="py-2">{req}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Curl Example */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Example: curl Command</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto whitespace-pre">{curlExample}</pre>
              <CopyBtn text={curlExample} id="curl" />
            </div>
          </CardContent>
        </Card>

        {/* Google Apps Script Example */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Example: Google Apps Script</CardTitle></CardHeader>
          <CardContent>
            <div className="relative">
              <pre className="bg-muted p-4 rounded text-xs font-mono overflow-x-auto whitespace-pre">{gasExample}</pre>
              <CopyBtn text={gasExample} id="gas" />
            </div>
          </CardContent>
        </Card>

        {/* Headers */}
        <Card>
          <CardHeader><CardTitle className="text-lg">Required Headers</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 pr-4 font-medium text-foreground">Header</th>
                    <th className="text-left py-2 font-medium text-foreground">Value</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-b border-border"><td className="py-2 pr-4 font-mono text-xs">apikey</td><td className="py-2">Your Service Role Key</td></tr>
                  <tr className="border-b border-border"><td className="py-2 pr-4 font-mono text-xs">Authorization</td><td className="py-2">Bearer YOUR_SERVICE_ROLE_KEY</td></tr>
                  <tr className="border-b border-border"><td className="py-2 pr-4 font-mono text-xs">Content-Type</td><td className="py-2">application/json</td></tr>
                  <tr><td className="py-2 pr-4 font-mono text-xs">Prefer</td><td className="py-2">return=representation (optional)</td></tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default AdminApiInfo;
