import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { ADDRESS_FULL, EMAIL, PHONE_PRIMARY, PHONE_PRIMARY_TEL } from '@/config/business';

const Terms = () => (
  <>
    <SEOHead
      title="Terms & Conditions | HOMSOFADECOR"
      description="Read the HOMSOFADECOR terms and conditions covering orders, payment, shipping, returns, warranty, and governing law for our furniture business in Bengaluru."
      canonicalPath="/terms"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Terms & Conditions', url: '/terms' }]} />

    <section className="py-4">
      <div className="container mx-auto px-4">
        <nav className="text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-secondary">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Terms & Conditions</span>
        </nav>

        <div className="max-w-3xl mx-auto prose prose-neutral">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">Terms & Conditions</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: March 2026</p>

          <p className="text-muted-foreground mb-6">
            Welcome to HOMSOFADECOR. By accessing our website and placing an order, you agree to be bound by the following terms and conditions. Please read them carefully before making a purchase.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">1. Orders</h2>
          <p className="text-muted-foreground mb-6">
            All orders placed through our website are subject to acceptance and availability. We reserve the right to refuse or cancel any order at our discretion. Custom-made furniture orders cannot be cancelled once production has begun. You will receive an order confirmation call within 24 hours of placing your order.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">2. Pricing</h2>
          <p className="text-muted-foreground mb-6">
            All prices listed on our website are in Indian Rupees (₹) and are inclusive of GST. Prices are subject to change without prior notice. The price applicable to your order is the price displayed at the time of placing the order. Custom furniture pricing may vary based on dimensions, materials, and design complexity.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">3. Payment</h2>
          <p className="text-muted-foreground mb-6">
            We currently accept Cash on Delivery (COD) as the primary payment method. For custom orders and bulk orders, an advance payment of 50% may be required before production begins. Online payment options will be available soon.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">4. Shipping & Delivery</h2>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
            <li>Free delivery within Bengaluru (pincodes starting with 560)</li>
            <li>A flat shipping charge of ₹500 applies for deliveries outside Bengaluru</li>
            <li>Standard delivery time: 7-15 business days for ready-made furniture</li>
            <li>Custom furniture: 15-30 business days depending on design complexity</li>
            <li>We will contact you to schedule a convenient delivery slot</li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">5. Returns & Exchanges</h2>
          <p className="text-muted-foreground mb-4">
            We accept returns and exchanges within <strong>7 days of delivery</strong> under the following conditions:
          </p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
            <li>The product has a manufacturing defect</li>
            <li>The product delivered is significantly different from what was ordered</li>
            <li>The product is damaged during transit</li>
          </ul>
          <p className="text-muted-foreground mb-6">
            Custom-made furniture is <strong>non-returnable</strong> unless there is a manufacturing defect. Please inspect your furniture at the time of delivery and report any issues immediately.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">6. Warranty</h2>
          <p className="text-muted-foreground mb-6">
            All HOMSOFADECOR furniture comes with a <strong>5-year structural warranty</strong> covering the frame and internal mechanism. This warranty does not cover normal wear and tear, fabric fading, stains, damage caused by misuse, or damage caused by pets. Upholstery fabric and leather warranties vary by material - please ask at the time of purchase.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">7. Limitation of Liability</h2>
          <p className="text-muted-foreground mb-6">
            HOMSOFADECOR shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services. Our total liability shall not exceed the amount paid by the customer for the specific product or service in question.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">8. Governing Law</h2>
          <p className="text-muted-foreground mb-6">
            These terms and conditions are governed by and construed in accordance with the laws of India. Any disputes arising from these terms shall be subject to the exclusive jurisdiction of the courts in <strong>Bengaluru, Karnataka</strong>.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">9. Contact Us</h2>
          <p className="text-muted-foreground mb-2">For questions about these terms, please contact us:</p>
          <ul className="list-none text-muted-foreground space-y-1 mb-6">
            <li>Email: <a href={`mailto:${EMAIL}`} className="text-secondary hover:underline">{EMAIL}</a></li>
            <li>Phone: <a href={`tel:${PHONE_PRIMARY_TEL}`} className="text-secondary hover:underline">{PHONE_PRIMARY}</a></li>
            <li>Address: {ADDRESS_FULL}</li>
          </ul>
        </div>
      </div>
    </section>
  </>
);

export default Terms;
