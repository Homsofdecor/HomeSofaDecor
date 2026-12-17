export async function GET(): Promise<Response> {
  try {
    const { buildSitemapXml } = await import("@/lib/sitemap.server");
    const xml = await buildSitemapXml();
    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("sitemap generation failed", error);
    return new Response("Error generating sitemap", { status: 500 });
  }
}
