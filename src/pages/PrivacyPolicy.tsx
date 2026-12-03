import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema } from '@/components/SchemaMarkup';
import { Link } from '@/lib/router-compat';
import { ADDRESS_FULL, EMAIL, PHONE_PRIMARY, PHONE_PRIMARY_TEL } from '@/config/business';

const PrivacyPolicy = () => (
  <>
    <SEOHead
      title="Privacy Policy | HOMSOFADECOR"
      description="Read the HOMSOFADECOR privacy policy. Learn how we collect, use, and protect your personal information in compliance with Indian IT Act."
      canonicalPath="/privacy-policy"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Privacy Policy', url: '/privacy-policy' }]} />

    <section className="py-4">
      <div className="container mx-auto px-4">
        <nav className="text-sm text-muted-foreground mb-8">
          <Link to="/" className="hover:text-secondary">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">Privacy Policy</span>
        </nav>

        <div className="max-w-3xl mx-auto prose prose-neutral">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-2">Privacy Policy</h1>
          <p className="text-sm text-muted-foreground mb-8">Last updated: March 2026</p>

          <p className="text-muted-foreground mb-6">
            HOMSOFADECOR ("we", "us", or "our") is committed to protecting the privacy of our customers and website visitors. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or make a purchase.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">1. Information We Collect</h2>
          <p className="text-muted-foreground mb-4">We may collect the following types of personal information:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
            <li><strong>Personal Details:</strong> Name, email address, phone number, shipping address</li>
            <li><strong>Order Information:</strong> Products purchased, order value, payment method</li>
            <li><strong>Communication Data:</strong> Messages sent through our contact form or WhatsApp</li>
            <li><strong>Technical Data:</strong> IP address, browser type, device information, pages visited</li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">2. How We Use Your Information</h2>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
            <li>To process and fulfil your orders</li>
            <li>To communicate with you about your enquiries and orders</li>
            <li>To send promotional offers and updates (with your consent)</li>
            <li>To improve our website, products, and services</li>
            <li>To comply with legal obligations</li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">3. Cookies & Tracking</h2>
          <p className="text-muted-foreground mb-6">
            Our website uses cookies and similar tracking technologies to enhance your browsing experience, analyse website traffic, and understand user preferences. You can control cookie settings through your browser. Third-party analytics tools (such as Google Analytics) may also collect anonymous usage data.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">4. Third-Party Sharing</h2>
          <p className="text-muted-foreground mb-6">
            We do not sell, trade, or rent your personal information to third parties. We may share your data with trusted service providers who assist us in operating our website, processing payments, or delivering orders - strictly on a need-to-know basis and under confidentiality agreements.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">5. Data Security</h2>
          <p className="text-muted-foreground mb-6">
            We implement industry-standard security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of electronic transmission or storage is 100% secure, and we cannot guarantee absolute security.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">6. Your Rights</h2>
          <p className="text-muted-foreground mb-4">Under applicable Indian laws, you have the right to:</p>
          <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data (subject to legal retention requirements)</li>
            <li>Withdraw consent for marketing communications</li>
          </ul>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">7. Compliance with Indian IT Act</h2>
          <p className="text-muted-foreground mb-6">
            This privacy policy is in compliance with the Information Technology Act, 2000, and the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011. We are committed to handling your sensitive personal data in accordance with these regulations.
          </p>

          <h2 className="font-heading text-xl font-bold text-foreground mt-8 mb-4">8. Contact Us</h2>
          <p className="text-muted-foreground mb-2">For privacy-related concerns, please contact us:</p>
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

export default PrivacyPolicy;
