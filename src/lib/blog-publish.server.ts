import { supabaseAdmin } from "@/integrations/supabase/client.server";

export { supabaseAdmin };

const BUCKET = "media";
const FOLDER = "blog-fetched";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-publish-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export function sanitizeSlug(s: string): string {
  return (
    (s || "post")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "post"
  );
}

function extFromMime(mime: string): { ext: string; contentType: string } {
  const m = mime.toLowerCase();
  if (m.includes("png")) return { ext: "png", contentType: "image/png" };
  if (m.includes("webp")) return { ext: "webp", contentType: "image/webp" };
  if (m.includes("gif")) return { ext: "gif", contentType: "image/gif" };
  if (m.includes("avif")) return { ext: "avif", contentType: "image/avif" };
  return { ext: "jpg", contentType: "image/jpeg" };
}

function storageHost(): string | null {
  try {
    return new URL(process.env["SUPABASE_URL"] ?? "").hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Mirror an external image into Storage so ephemeral CDN URLs never 404 later. */
export async function storeImage(url: string, slug: string): Promise<string> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error("Invalid image URL");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("Disallowed image protocol");
  }
  const host = parsed.hostname.toLowerCase();
  const ownHost = storageHost();
  const allowed = new Set(
    [
      "images.unsplash.com",
      "plus.unsplash.com",
      "replicate.delivery",
      "pbxt.replicate.delivery",
      ownHost,
    ].filter(Boolean) as string[],
  );
  if (!allowed.has(host)) throw new Error("Disallowed image host");
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host === "localhost" || host.endsWith(".local")) {
    throw new Error("Disallowed image host");
  }
  // Already on our Storage - no need to mirror.
  if (host === ownHost && parsed.pathname.includes(`/${BUCKET}/`)) return url;

  const resp = await fetch(parsed.toString(), { redirect: "error" });
  if (!resp.ok) throw new Error(`fetch image failed: ${resp.status}`);
  const { ext, contentType } = extFromMime(resp.headers.get("content-type") || "image/jpeg");
  const bytes = new Uint8Array(await resp.arrayBuffer());
  const path = `${FOLDER}/${sanitizeSlug(slug)}-${Date.now()}.${ext}`;
  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType, upsert: true });
  if (error) throw error;
  return supabaseAdmin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Constant-time-ish comparison for short secrets. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}