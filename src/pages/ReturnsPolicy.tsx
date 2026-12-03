import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { ChevronRight } from 'lucide-react';
import { PHONE_PRIMARY, PHONE_PRIMARY_WA } from '@/config/business';

const ReturnsPolicy = () => (
  <>
    <SEOHead title="Returns & Refund Policy | HOMSOFADECOR" description="HOMSOFADECOR returns, refund and replacement policy for sofas and furniture orders." canonicalPath="/returns-policy" />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Returns Policy', url: '/returns-policy' }]} />
    <section className="py-10">
      <div className="container mx-auto px-4 max-w-3xl">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link><ChevronRight className="h-3 w-3" /><span className="text-foreground font-medium">Returns Policy</span>
        </nav>
        <h1 className="font-heading text-3xl font-bold text-foreground mb-6">Returns & Refund Policy</h1>
        <div className="prose prose-sm max-w-none text-muted-foreground space-y-4">
          <p>We take great pride in the craftsmanship of every HOMSOFADECOR product. If something isn't right, here's how we make it right.</p>

          <h2 className="text-foreground font-semibold text-lg mt-6">7-Day Return Window</h2>
          <p>Returns are accepted within <strong>7 days of delivery</strong> for the following reasons only:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Manufacturing defects (broken frame, torn upholstery, faulty stitching).</li>
            <li>Wrong product or wrong variant delivered.</li>
            <li>Significant damage during transit (must be reported within 48 hours of delivery with unboxing video).</li>
          </ul>

          <h2 className="text-foreground font-semibold text-lg mt-6">Non-Returnable Items</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Custom-made / made-to-order sofas (non-standard size, fabric, or color).</li>
            <li>Products that have been used, soiled, or assembled incorrectly.</li>
            <li>Items returned without original packaging or tags.</li>
          </ul>

          <h2 className="text-foreground font-semibold text-lg mt-6">How to Initiate a Return</h2>
          <ol className="list-decimal pl-5 space-y-1">
            <li>WhatsApp us at <a href={`https://wa.me/${PHONE_PRIMARY_WA}`} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">{PHONE_PRIMARY}</a> with order number, photos, and reason.</li>
            <li>Our team will inspect and confirm pickup within 24-48 hours.</li>
            <li>Reverse pickup is arranged at no extra cost for valid claims.</li>
          </ol>

          <h2 className="text-foreground font-semibold text-lg mt-6">Refunds</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Refunds are processed within <strong>5-7 working days</strong> after receiving the returned item back at our warehouse.</li>
            <li>Refunds for prepaid orders are credited to the original payment method.</li>
            <li>For COD orders, refunds are processed via UPI or bank transfer (we'll collect details from you).</li>
            <li>Shipping/COD charges are non-refundable unless the return is due to our error.</li>
          </ul>

          <h2 className="text-foreground font-semibold text-lg mt-6">Replacement</h2>
          <p>You may opt for a replacement instead of a refund - we'll dispatch the replacement piece as soon as the original is picked up.</p>

          <h2 className="text-foreground font-semibold text-lg mt-6">Order Cancellation</h2>
          <p>Orders can be cancelled free of cost <strong>before dispatch</strong>. After dispatch, our standard return policy applies.</p>
        </div>
      </div>
    </section>
  </>
);

export default ReturnsPolicy;
