import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const getPostSchema = z.object({
  slug: z.string().trim().min(1).max(300),
});

/**
 * Server-side blog post fetch so the article HTML, meta tags and
 * Article JSON-LD are present in the first response.
 */
export const getBlogPostBySlugFn = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => getPostSchema.parse(input))
  .handler(async ({ data }) => {
    const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
    const supabase = await getPublicReadSupabase();

    const { data: post } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", data.slug)
      .eq("is_published", true)
      .maybeSingle();

    return { post: post ?? null };
  });

export const BLOG_POSTS_PER_PAGE = 6;

const listPostsSchema = z.object({
  page: z.number().int().min(1).default(1),
  category: z.string().trim().min(1).max(200).optional(),
  search: z.string().trim().min(1).max(200).optional(),
});

/**
 * Server-side blog listing fetch. /blog previously had no loader at all -
 * the route rendered a lazy client component that fetched with the anon
 * `supabase` client via useQuery, so the FIRST response (what search
 * engines, social-share bots and any non-JS client see) always showed the
 * loading skeleton with zero post links, regardless of how many posts
 * existed. This mirrors that same query exactly, server-side, so the
 * default view (page 1, no filters - the URL every inbound link and the
 * nav bar actually point at) ships with real content from the start.
 */
export const getBlogPostsFn = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => listPostsSchema.parse(input))
  .handler(async ({ data }) => {
    const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
    const supabase = await getPublicReadSupabase();

    let query = supabase
      .from("blog_posts")
      .select("*", { count: "exact" })
      .eq("is_published", true)
      .order("published_at", { ascending: false });

    if (data.category) query = query.eq("category", data.category);
    if (data.search) query = query.ilike("title", `%${data.search}%`);

    const from = (data.page - 1) * BLOG_POSTS_PER_PAGE;
    query = query.range(from, from + BLOG_POSTS_PER_PAGE - 1);

    const { data: posts, count, error } = await query;
    if (error) {
      console.error("[blog] list query failed:", error.message);
      return { posts: [], total: 0 };
    }

    return { posts: posts ?? [], total: count ?? 0 };
  });
