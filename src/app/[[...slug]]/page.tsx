import PageRouter from "@/app-router/PageRouter";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const SEO: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Sofa Manufacturers in Bangalore | HomSofaDecor HBR Layout",
    description: "Custom sofa manufacturers in Bangalore. L-shape, recliner, wooden & sofa-cum-bed sets built to order. Free delivery in HBR Layout. Visit showroom.",
  },
  "/products": {
    title: "Buy Sofa Sets Online in Bangalore | HomSofaDecor Shop",
    description: "Shop custom sofas, L-shape, recliners, wooden sofa sets & sofa-cum-beds in Bangalore. Factory pricing, 5-year frame warranty, free HBR Layout delivery.",
  },
  "/blog": {
    title: "Sofa Buying Guides & Care Tips | HomSofaDecor Blog",
    description: "Expert sofa guides from Bangalore's custom sofa makers - fabrics, dimensions, care, styling & pricing tips for Indian homes.",
  },
  "/about": { title: "About HomSofaDecor - Bangalore's Custom Sofa Makers", description: "10+ years crafting handmade sofas in HBR Layout, Bangalore. Meet the family workshop behind every HomSofaDecor sectional, recliner & wooden sofa set." },
  "/about-homsofadecor": { title: "About Homsofadecor - Custom Sofa Makers in Bengaluru", description: "Homsofadecor crafts custom sofas in HBR Layout, Bengaluru. Made-to-order, premium materials, direct from workshop. Meet our team, see our process." },
  "/contact": { title: "Contact HomSofaDecor - Sofa Showroom in HBR Layout", description: "Call, WhatsApp or visit our HBR Layout sofa showroom in Bangalore. Free consultation on custom sofas, upholstery & delivery across Bengaluru." },
  "/gallery": { title: "Sofa Design Gallery - Bangalore Custom Sofa Makers", description: "Browse 200+ real customer sofas made in our Bangalore workshop - L-shape, recliner, wooden & fabric designs. Get inspiration for your living room." },
  "/services": { title: "Custom Sofa & Upholstery Services in Bangalore", description: "Custom sofa manufacturing and upholstery services in Bangalore. Made in our HBR Layout workshop with 5-year frame warranty." },
  "/sofas-in-bengaluru": { title: "Buy Premium Sofas in Bengaluru | HOMSOFADECOR", description: "Shop premium handcrafted sofas in Bengaluru at HOMSOFADECOR. L-shape sofas, recliners, leather sofas, custom designs. Factory-direct pricing. Free delivery." },
  "/custom-sofas-bengaluru": { title: "Custom Sofa Manufacturing in Bengaluru | HOMSOFADECOR", description: "Custom sofas manufactured in Bengaluru by HOMSOFADECOR. Choose your design, size & fabric from 200+ materials. 5-year warranty, factory pricing." },
  "/sofa-upholstery-bengaluru": { title: "Best Sofa Upholstery Services in Bengaluru - HOMSOFADECOR", description: "Professional sofa re-upholstery in Bengaluru by HOMSOFADECOR. Fabric, leather & velvet options with free pickup and delivery from ₹4,000." },
  "/book-showroom-visit": { title: "Book a Showroom Visit - Homsofadecor HBR Layout", description: "Book a free showroom visit at Homsofadecor HBR Layout, Bengaluru. See live sofa models, 300+ fabric swatches, and meet our craftsmen. Walk-ins welcome." },
  "/request-quote": { title: "Request a Custom Sofa Quote - Homsofadecor Bengaluru", description: "Get a free custom sofa quote from Homsofadecor. Share your configuration, fabric, room dimensions, and budget. We respond within 24 hours." },
  "/customer-reviews": { title: "Customer Reviews - Homsofadecor Bengaluru", description: "Read real reviews from Homsofadecor customers across Bengaluru. See what buyers in HBR Layout, Whitefield, Sarjapur, and more say about our custom sofas." },
  "/faq": { title: "Sofa FAQs - Pricing, Delivery, Warranty | HomSofaDecor", description: "Answers to common questions about custom sofa cost in Bangalore, materials, delivery time, warranty & showroom visits." },
  "/our-craftsmanship": { title: "Our Craftsmanship - How Homsofadecor Builds a Sofa", description: "See how Homsofadecor builds custom sofas in HBR Layout: kiln-dried hardwood, sinuous suspension, 32D foam, hand-finished upholstery, multi-stage QC." },
  "/shoaib-khan-founder": { title: "Shoaib Khan - Founder, Homsofadecor Bengaluru", description: "Shoaib Khan is the founder of Homsofadecor, a custom sofa workshop in HBR Layout Bengaluru. Read about his background in upholstery and design philosophy." },
  "/privacy-policy": { title: "Privacy Policy | HOMSOFADECOR", description: "Read the HOMSOFADECOR privacy policy. Learn how we collect, use, and protect your personal information in compliance with Indian IT Act." },
  "/terms": { title: "Terms & Conditions | HOMSOFADECOR", description: "Read the HOMSOFADECOR terms and conditions covering orders, payment, shipping, returns, warranty, and governing law for our furniture business in Bengaluru." },
  "/shipping-policy": { title: "Shipping Policy | HOMSOFADECOR", description: "Delivery timelines, charges and serviceability for HOMSOFADECOR orders across India." },
  "/returns-policy": { title: "Returns & Refund Policy | HOMSOFADECOR", description: "HOMSOFADECOR returns, refund and replacement policy for sofas and furniture orders." },
  "/sitemap": { title: "Sitemap | HOMSOFADECOR", description: "Browse the complete HOMSOFADECOR sitemap. Find links to all our pages, product categories, and services." },
  "/admin/login": { title: "Admin Login | HOMSOFADECOR", description: "HOMSOFADECOR administration login." },
  "/admin/forgot-password": { title: "Forgot Admin Password | HOMSOFADECOR", description: "Reset your HOMSOFADECOR administration password." },
  "/admin/reset-password": { title: "Reset Admin Password | HOMSOFADECOR", description: "Reset your HOMSOFADECOR administration password." },
};

export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;
  const pathname = `/${slug.join("/")}` || "/";
  const isPrivate = pathname.startsWith("/admin") || pathname.startsWith("/account") || pathname.startsWith("/checkout") || pathname.startsWith("/order-confirmation") || pathname === "/auth" || pathname === "/reset-password";
  const fallback = pathname.startsWith("/products/")
    ? { title: "Sofa Product | HOMSOFADECOR", description: "Explore handcrafted sofas and furniture from HOMSOFADECOR in Bengaluru." }
    : pathname.startsWith("/blog/")
      ? { title: "Sofa Guide | HOMSOFADECOR Blog", description: "Sofa buying, care and furniture guides from HOMSOFADECOR Bengaluru." }
      : pathname.startsWith("/category/")
        ? { title: "Sofa Collection | HOMSOFADECOR", description: "Browse custom-made sofa collections from HOMSOFADECOR Bengaluru." }
        : pathname.startsWith("/services/")
          ? { title: "Furniture Service in Bengaluru | HOMSOFADECOR", description: "Professional sofa and furniture services from HOMSOFADECOR Bengaluru." }
          : { title: "HOMSOFADECOR | Custom Sofa Manufacturers in Bengaluru", description: "Custom sofas, furniture manufacturing, upholstery and wood polishing in Bengaluru." };
  const seo = SEO[pathname] ?? fallback;
  return {
    title: seo.title,
    description: seo.description,
    keywords: "custom sofa Bengaluru, sofa manufacturers Bangalore, HOMSOFADECOR",
    alternates: { canonical: pathname },
    robots: isPrivate ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: { title: seo.title, description: seo.description, url: pathname, type: pathname.startsWith("/blog/") ? "article" : "website", images: ["/og-image.jpg"] },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: ["/og-image.jpg"] },
  };
}

export default async function CatchAllPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug = [] } = await params;
  return <PageRouter pathname={`/${slug.join("/")}`} />;
}
