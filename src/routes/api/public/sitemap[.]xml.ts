import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { buildSitemapXml } = await import("@/lib/sitemap.server");
          const xml = await buildSitemapXml();
          return new Response(xml, {
            headers: {
              "Content-Type": "application/xml",
              "Cache-Control": "public, max-age=3600",
            },
          });
        } catch (e) {
          console.error("sitemap generation failed", e);
          return new Response("Error generating sitemap", { status: 500 });
        }
      },
    },
  },
});
