import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/create-blog-post")({
  server: {
    handlers: {
      OPTIONS: async () => {
        const { corsHeaders } = await import("@/lib/blog-publish.server");
        return new Response("ok", { headers: corsHeaders });
      },
      POST: async ({ request }) => {
        const { json, safeEqual, storeImage, supabaseAdmin } = await import(
          "@/lib/blog-publish.server"
        );
        const { getOptionalUserId } = await import("@/lib/commerce.server");

        try {
          const authHeader = request.headers.get("Authorization");
          if (!authHeader?.startsWith("Bearer ")) {
            return json({ error: "Missing authorization" }, 401);
          }
          const token = authHeader.slice(7);
          const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"] ?? "";
          const isServiceRole = serviceRoleKey !== "" && safeEqual(token, serviceRoleKey);
          if (!isServiceRole) {
            const userId = await getOptionalUserId(authHeader);
            if (!userId) return json({ error: "Unauthorized" }, 401);
          }

          const body = (await request.json()) as Record<string, any>;
          const title = typeof body["title"] === "string" ? body["title"].trim() : "";
          const slug = typeof body["slug"] === "string" ? body["slug"].trim() : "";
          if (!title || !slug) return json({ error: "title and slug are required" }, 400);

          let finalImage: string | null = body["featured_image"] || null;
          if (finalImage) {
            try {
              finalImage = await storeImage(finalImage, slug);
            } catch (e) {
              console.error("storeImage failed, keeping source URL:", e);
            }
          }

          const isPublished = body["is_published"] ?? false;
          const { data, error } = await supabaseAdmin
            .from("blog_posts")
            .insert({
              title,
              slug,
              content: body["content"] || null,
              excerpt: body["excerpt"] || null,
              featured_image: finalImage,
              category: body["category"] || null,
              tags: body["tags"] || null,
              author_name: body["author_name"] || "Shoaib Khan",
              author_bio: body["author_bio"] || null,
              is_published: isPublished,
              published_at: isPublished ? new Date().toISOString() : null,
              meta_title: body["meta_title"] || null,
              meta_description: body["meta_description"] || null,
              meta_keywords: body["meta_keywords"] || null,
            } as never)
            .select("id")
            .single();

          if (error) throw error;
          return json({ id: (data as { id: string }).id }, 201);
        } catch (err) {
          console.error("create-blog-post error", err);
          return json({ error: "Could not create blog post." }, 500);
        }
      },
    },
  },
});