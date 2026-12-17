import { createFileRoute, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import SEOHead from "@/components/SEOHead";
import { getBlogPostBySlugFn } from "@/lib/blog.functions";

import BlogPost from "@/legacy-pages/BlogPost";

export const Route = createFileRoute("/_public/blog/$slug")({
  loader: async ({ params }) => {
    const { post } = await getBlogPostBySlugFn({ data: { slug: params.slug } });
    if (!post) throw notFound();
    return post;
  },
  component: () => <BlogPost post={Route.useLoaderData()} />,
  notFoundComponent: () => (
    <>
      <SEOHead
        title="Article Not Found - HOMSOFADECOR"
        description="This article could not be found."
        noIndex
      />
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg text-muted-foreground">This article could not be found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/blog">Back to blog</Link>
        </Button>
      </div>
    </>
  ),
  errorComponent: () => (
    <>
      <SEOHead
        title="Article Not Found - HOMSOFADECOR"
        description="This article could not be found."
        noIndex
      />
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-lg text-muted-foreground">This article could not be found.</p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/blog">Back to blog</Link>
        </Button>
      </div>
    </>
  ),
});
