import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { getGalleryMediaFn } from "@/lib/gallery.functions";

const Gallery = lazyRouteComponent(() => import("@/legacy-pages/Gallery"));

function GalleryRoute() {
  return <Gallery initialData={Route.useLoaderData()} />;
}

export const Route = createFileRoute("/_public/gallery")({
  // Load the photo list on the server so the first response already contains
  // the <img> tags, instead of an empty shell that Google files as a soft 404.
  loader: async () => getGalleryMediaFn(),
  component: GalleryRoute,
});
