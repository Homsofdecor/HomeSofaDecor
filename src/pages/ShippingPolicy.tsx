import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { ChevronRight } from 'lucide-react';
import { EMAIL } from '@/config/business';

const ShippingPolicy = () => (
  <>
    <SEOHead title="Shipping Policy | HOMSOFADECOR" description="Delivery timelines, charges and serviceability for HOMSOFADECOR orders across India." canonicalPath="/shipping-policy" />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Shipping Policy', url: '/shipping-policy' }]} />
    <section className="py-10">
      <div className="container mx-auto px-4 max-w-3xl">
        <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-foreground">Home</Link><ChevronRight className="h-3 w-3" /><span className="text-foreground font-medium">Shipping Policy</span>
        </nav>
        <h1 className="font-heading text-3xl font-bold text-foreground mb-6">Shipping Policy</h1>
        <div className="prose prose-sm max-w-none text-muted-foreground space-y-4">
          <p>At HOMSOFADECOR we ship pan-India directly from our Bengaluru workshop. Below are the standard timelines and charges that apply to every order.</p>

          <h2 className="text-foreground font-semibold text-lg mt-6">Delivery Timeline</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Bengaluru (560xxx pincodes):</strong> 3-7 working days from order confirmation.</li>
            <li><strong>Other Karnataka cities:</strong> 5-10 working days.</li>
            <li><strong>Rest of India:</strong> 7-14 working days depending on location.</li>
            <li><strong>Pre-order / made-to-order items:</strong> 18-25 working days for crafting + dispatch.</li>
          </ul>

          <h2 className="text-foreground font-semibold text-lg mt-6">Shipping Charges</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Free delivery</strong> within Bengaluru (560xxx pincodes), regardless of order value.</li>
            <li>Outside Bengaluru: a flat ₹500 logistics charge applies per order.</li>
            <li>Bulky / multi-piece orders may be quoted separately - we'll confirm before dispatch.</li>
          </ul>

          <h2 className="text-foreground font-semibold text-lg mt-6">Order Tracking</h2>
          <p>You will receive your tracking number and courier name via email and WhatsApp once the order is dispatched. You can also track status anytime at <Link to="/track-order" className="text-secondary hover:underline">Track Order</Link> using your order number and email.</p>

          <h2 className="text-foreground font-semibold text-lg mt-6">Damaged or Missing on Arrival</h2>
          <p>If your shipment arrives damaged or pieces are missing, please record an unboxing video and email it to <a href={`mailto:${EMAIL}`} className="text-secondary hover:underline">{EMAIL}</a> within 48 hours. We will arrange replacement / refund as per our Return Policy.</p>

          <h2 className="text-foreground font-semibold text-lg mt-6">Installation</h2>
          <p>Free in-home placement is included for all Bengaluru deliveries. For other cities, the courier delivers to your doorstep and our customer-care team will guide assembly remotely.</p>
        </div>
      </div>
    </section>
  </>
);

export default ShippingPolicy;
