import SEOHead from '@/components/SEOHead';
import Breadcrumbs from '@/components/Breadcrumbs';
import LeadForm from '@/components/forms/LeadForm';
import { BreadcrumbSchema, ServiceSchema } from '@/components/SchemaMarkup';
import { MapPin, Clock, Phone, MessageCircle } from 'lucide-react';
import {
  ADDRESS_LINE_1,
  ADDRESS_LINE_2,
  BUSINESS_NAME,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_MAPS_URL,
  HOURS,
  PHONE_PRIMARY,
  PHONE_PRIMARY_TEL,
  PHONE_PRIMARY_WA,
} from '@/config/business';

const BookShowroomVisit = () => (
  <>
    <SEOHead
      title="Book a Showroom Visit - Homsofadecor HBR Layout"
      description="Book a free showroom visit at Homsofadecor HBR Layout, Bengaluru. See live sofa models, 300+ fabric swatches, and meet our craftsmen. Walk-ins welcome."
      canonicalPath="/book-showroom-visit"
    />
    <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Book a Showroom Visit', url: '/book-showroom-visit' }]} />
    <ServiceSchema name="Sofa Showroom Visit" description="Book a free in-person consultation at Homsofadecor HBR Layout, Bengaluru to see live sofa models and pick fabrics." />

    <section className="container mx-auto px-4 py-10 md:py-14 max-w-5xl">
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Book a Showroom Visit' }]} className="mb-5" />
      <h1 className="font-heading text-3xl md:text-4xl font-bold mb-3">Book a Showroom Visit</h1>
      <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl mb-10">
        Plan your visit to our HBR Layout showroom. Our designer will keep a slot free, walk you through fabric swatches, and have a layout ready for your room.
      </p>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <LeadForm
            source="Showroom Booking"
            submitLabel="Book My Visit"
            fields={[
              { name: 'name', label: 'Your Name', type: 'text', required: true, placeholder: 'Full name' },
              { name: 'phone', label: 'Phone (WhatsApp)', type: 'tel', required: true, placeholder: '10-digit number' },
              { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'you@example.com' },
              { name: 'preferred_date', label: 'Preferred Date', type: 'date', required: true },
              { name: 'preferred_time', label: 'Preferred Time Slot', type: 'select', required: true, options: ['10 AM - 12 PM', '12 PM - 2 PM', '2 PM - 4 PM', '4 PM - 6 PM'] },
              { name: 'looking_for', label: 'What are you looking for?', type: 'textarea', placeholder: 'e.g. 6-seater L-shape in velvet for a 12x14 ft living room', required: false },
            ]}
          />
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h2 className="font-heading text-lg font-semibold mb-4 text-foreground">Showroom Details</h2>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-secondary">{ADDRESS_LINE_1},<br />{ADDRESS_LINE_2}</a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <span>Mon-Sat: {HOURS.monSat.label}<br />Sunday: {HOURS.sunday.label}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <a href={`tel:${PHONE_PRIMARY_TEL}`} className="hover:text-secondary">{PHONE_PRIMARY}</a>
              </li>
              <li className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                <a href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I%27d%20like%20to%20visit%20the%20showroom`} target="_blank" rel="noopener noreferrer" className="hover:text-secondary" data-cta="whatsapp">Message on WhatsApp</a>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl overflow-hidden border border-border shadow-xs">
            <iframe
              title={`${BUSINESS_NAME} showroom location on Google Maps`}
              src={GOOGLE_MAPS_EMBED_URL}
              width="100%"
              height="280"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  </>
);

export default BookShowroomVisit;