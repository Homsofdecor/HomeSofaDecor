import { createFileRoute } from "@tanstack/react-router";
import { getBlogPostsFn } from "@/lib/blog.functions";
import Blog from "@/legacy-pages/Blog";

function BlogIndexRoute() {
  return <Blog initialData={Route.useLoaderData()} />;
}

export const Route = createFileRoute("/_public/blog/")({
  // Unconditionally loads page 1 with no filters - the default view every
  // inbound link, the nav bar, and a bare crawler hit on /blog resolves to.
  // Pagination, category filters and search continue to be handled entirely
  // client-side by <Blog>'s own useQuery, unchanged; this only guarantees
  // the first response for the common case contains real post links instead
  // of a loading skeleton.
  loader: async () => getBlogPostsFn({ data: { page: 1 } }),
  component: BlogIndexRoute,
});
