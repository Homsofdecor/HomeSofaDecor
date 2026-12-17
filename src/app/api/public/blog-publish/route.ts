export async function OPTIONS(): Promise<Response> {
  const { corsHeaders } = await import("@/lib/blog-publish.server");
  return new Response("ok", { headers: corsHeaders });
}

export async function POST(request: Request): Promise<Response> {
  const { json, safeEqual, storeImage, supabaseAdmin } = await import(
    "@/lib/blog-publish.server"
  );
  const expected = process.env["BLOG_PUBLISH_TOKEN"];
  const token = request.headers.get("x-publish-token");

  if (!expected || !token || !safeEqual(token, expected)) {
    return json({ error: "Unauthorized" }, 401);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  if (body["probe"]) {
    return json({ ok: true, message: "Token valid. Endpoint reachable." });
  }

  const title = typeof body["title"] === "string" ? body["title"].trim() : "";
  const slug = typeof body["slug"] === "string" ? body["slug"].trim() : "";
  if (!title || !slug) return json({ error: "title and slug are required" }, 400);

  const image = body["featured_image"];
  if (typeof image === "string" && /^https?:\/\//i.test(image)) {
    try {
      body["featured_image"] = await storeImage(image, slug);
    } catch (error) {
      console.error("storeImage failed, keeping source URL:", error);
    }
  }

  if (body["is_published"] === true && !body["published_at"]) {
    body["published_at"] = new Date().toISOString();
  }

  const { data, error } = await supabaseAdmin
    .from("blog_posts")
    .insert(body as never)
    .select()
    .single();

  if (error) {
    console.error("blog-publish insert error", error);
    return json({ error: "Could not publish blog post." }, 400);
  }
  return json(data, 201);
}
