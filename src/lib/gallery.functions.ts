import { createServerFn } from "@tanstack/react-start";

export interface GalleryItem {
  id: string;
  url: string;
  alt_text: string | null;
  folder: string | null;
}

/**
 * The public gallery's photo list.
 *
 * media_library is admin-only under RLS (only is_admin() may SELECT), so the
 * old browser-side anon query always came back empty and /gallery rendered
 * "Gallery coming soon" for every visitor - a soft 404 sitting in the sitemap.
 * The files themselves are in the public `media` bucket, so listing their
 * URLs here exposes nothing that wasn't already public; only these four
 * columns leave the server.
 */
export const getGalleryMediaFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<GalleryItem[]> => {
    const { getPublicReadSupabase } = await import("@/integrations/supabase/public-read.server");
    const supabase = await getPublicReadSupabase();

    const { data, error } = await supabase
      .from("media_library")
      .select("id, url, alt_text, folder")
      .order("uploaded_at", { ascending: false });

    if (error) {
      console.error("gallery media query failed", error);
      return [];
    }
    return (data ?? []) as GalleryItem[];
  },
);
