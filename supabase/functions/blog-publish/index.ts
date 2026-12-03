import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-publish-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const BUCKET = "media";
const FOLDER = "blog-fetched";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function sanitizeSlug(s: string): string {
  return (s || "post")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "post";
}

function extFromMime(mime: string): { ext: string; contentType: string } {
  const m = mime.toLowerCase();
  if (m.includes("png")) return { ext: "png", contentType: "image/png" };
  if (m.includes("webp")) return { ext: "webp", contentType: "image/webp" };
  if (m.includes("gif")) return { ext: "gif", contentType: "image/gif" };
  if (m.includes("avif")) return { ext: "avif", contentType: "image/avif" };
  return { ext: "jpg", contentType: "image/jpeg" };
}

async function storeImage(
  supabase: ReturnType<typeof createClient>,
  url: string,
  slug: string,
): Promise<string> {
  // SSRF guard: only allow http(s) on an allow-list of trusted image hosts.
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid image URL");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Disallowed image protocol");
  }
  const ALLOWED_HOSTS = new Set([
    "images.unsplash.com",
    "plus.unsplash.com",
    "replicate.delivery",
    "pbxt.replicate.delivery",
    "vqvupyzaqkpkypwxmvpl.supabase.co",
  ]);
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) {
    throw new Error("Disallowed image host");
  }
  // Reject literal IPs / private/link-local ranges as a defense in depth.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host === "localhost" || host.endsWith(".local")) {
    throw new Error("Disallowed image host");
  }
  const resp = await fetch(parsed.toString(), { redirect: "error" });
  if (!resp.ok) throw new Error(`fetch image failed: ${resp.status}`);
  const { ext, contentType } = extFromMime(
    resp.headers.get("content-type") || "image/jpeg",
  );
  const bytes = new Uint8Array(await resp.arrayBuffer());
  const path = `${FOLDER}/${sanitizeSlug(slug)}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType, upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const expected = Deno.env.get("BLOG_PUBLISH_TOKEN");
  const token = req.headers.get("x-publish-token");
  if (!expected || !token || token !== expected) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  if (body?.probe) {
    return json({ ok: true, message: "Token valid. Endpoint reachable." });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const slug = typeof body.slug === "string" ? body.slug.trim() : "";
  if (!title || !slug) {
    return json({ error: "title and slug are required" }, 400);
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // Mirror remote featured_image into Storage so the URL never expires.
  const img = body.featured_image;
  if (typeof img === "string" && /^https?:\/\//i.test(img)) {
    try {
      body.featured_image = await storeImage(supabase, img, slug);
    } catch (e) {
      console.error("storeImage failed, keeping source URL:", e);
    }
  }

  // Auto-set published_at when publishing without an explicit timestamp.
  if (body.is_published === true && !body.published_at) {
    body.published_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("blog_posts")
    .insert(body)
    .select()
    .single();

  if (error) {
    console.error("blog-publish insert error", error);
    return json({ error: "Could not publish blog post." }, 400);
  }
  return json(data, 201);
});