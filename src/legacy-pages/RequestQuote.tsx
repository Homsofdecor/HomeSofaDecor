import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import LeadForm from '@/components/forms/LeadForm';
import { BreadcrumbSchema, ServiceSchema } from '@/components/SchemaMarkup';
import { useSearchParams } from '@/lib/router-compat';
import { MessageCircle } from 'lucide-react';
import { PHONE_PRIMARY_WA } from '@/config/business';

const RequestQuote = () => {
  const [params] = useSearchParams();
  const productPrefill = params.get('product') || '';
  const source = productPrefill ? `Quote Request - Product: ${productPrefill}` : 'Quote Request';

  return (
    <>
      <SEOHead
        title="Request a Custom Sofa Quote - Homsofadecor Bengaluru"
        description="Get a free custom sofa quote from Homsofadecor. Share your configuration, fabric, room dimensions, and budget. We respond within 24 hours."
        canonicalPath="/request-quote"
      />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Request a Quote', url: '/request-quote' }]} />
      <ServiceSchema name="Custom Sofa Quote Request" description="Request a free custom sofa quote from Homsofadecor Bengaluru, made-to-order in our HBR Layout workshop." />

      <section className="container mx-auto px-4 py-10 md:py-14 max-w-3xl">
        <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Request a Quote' }]} className="mb-5" />
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-3">Request a Free Custom Sofa Quote</h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8">
          Tell us about your space and what you want - we will send a fixed quote with fabric options, lead time, and a sketch within 24 hours. Free, no obligation.
        </p>

        {productPrefill && (
          <div className="mb-6 p-4 rounded-xl bg-secondary/10 border border-secondary/30 text-sm">
            Quoting based on: <strong>{productPrefill}</strong>. We will customise dimensions and fabric.
          </div>
        )}

        <LeadForm
          source={source}
          submitLabel="Send My Quote Request"
          fields={[
            { name: 'name', label: 'Your Name', type: 'text', required: true },
            { name: 'phone', label: 'Phone (WhatsApp)', type: 'tel', required: true },
            { name: 'email', label: 'Email', type: 'email', required: false },
            { name: 'configuration', label: 'Configuration', type: 'select', required: true, options: ['2-seater', '3-seater', '3+2 Sofa Set', '3+1+1 Sofa Set', 'L-Shape 5-seater', 'L-Shape 6-seater', 'L-Shape 7-seater', 'U-Shape', 'Recliner', 'Sofa Cum Bed', 'Wooden Sofa', 'Other / Custom'] },
            { name: 'material', label: 'Material Preference', type: 'select', required: true, options: ['Fabric', 'Velvet', 'Leatherette', 'Pure Leather', 'Cotton / Linen', 'Not sure - suggest options'] },
            { name: 'room_dimensions', label: 'Room Dimensions (LxW in feet)', type: 'text', placeholder: 'e.g. 14 x 12 ft', required: false },
            { name: 'budget', label: 'Budget Range', type: 'select', required: false, options: ['Under ₹25,000', '₹25,000 - ₹40,000', '₹40,000 - ₹60,000', '₹60,000 - ₹1,00,000', '₹1,00,000+'] },
            { name: 'notes', label: 'Additional Notes', type: 'textarea', placeholder: 'Reference photos, special requirements, timeline…', required: false },
          ]}
        />

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Prefer to chat?{' '}
          <a
            href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%27d%20like%20a%20custom%20sofa%20quote`}
            target="_blank"
            rel="noopener noreferrer"
            data-cta="whatsapp"
            className="inline-flex items-center gap-1.5 text-green-600 hover:text-green-700 font-medium"
          >
            <MessageCircle className="h-4 w-4" /> Message us on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
};

export default RequestQuote;