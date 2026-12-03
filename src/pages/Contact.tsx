import SEOHead from '@/components/SEOHead';
import { BreadcrumbSchema, FurnitureStoreSchema, FAQSchema } from '@/components/SchemaMarkup';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Phone, Mail, MapPin, Clock, Instagram, Facebook, MessageCircle, User, Tag, MessageSquare, Send } from 'lucide-react';
import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { notifyAdminFn } from '@/lib/notify.functions';
import { toast } from 'sonner';
import { Link } from '@/lib/router-compat';
import ThankYouDialog from '@/components/ThankYouDialog';
import {
  ADDRESS_LINE_1,
  ADDRESS_LINE_2,
  BENGALURU_SERVICE_AREA_GROUPS,
  BUSINESS_NAME,
  EMAIL,
  GOOGLE_MAPS_EMBED_URL,
  GOOGLE_MAPS_URL,
  HOURS,
  HOURS_SUMMARY,
  PHONE_PRIMARY,
  PHONE_PRIMARY_TEL,
  PHONE_PRIMARY_WA,
  PHONE_SECONDARY,
  PHONE_SECONDARY_TEL,
  SOCIAL,
} from '@/config/business';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const contactFaqs = [
  { q: 'Can I visit your showroom without an appointment?', a: `Yes, you can walk in during our working hours - ${HOURS_SUMMARY}. We recommend calling ahead if you want a dedicated consultation.` },
  { q: 'Which areas in Bengaluru do you deliver to?', a: 'We deliver across all areas of Bengaluru. For addresses within Bengaluru (pincode starting with 560), delivery is free. For locations outside Bengaluru, a shipping charge of ₹500 applies.' },
  { q: 'How quickly will you respond to my enquiry?', a: `We aim to respond to all enquiries within 2-4 hours during business hours. For urgent requests, please call us directly at ${PHONE_PRIMARY}.` },
];

const subjects = ['General Enquiry', 'Custom Sofa Quote', 'Upholstery Service', 'Bulk Order', 'Other'];

const Contact = () => {
  const notifyAdminSrv = useServerFn(notifyAdminFn);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [submittedName, setSubmittedName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    if (!form.email.trim()) { toast.error('Email is required'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { toast.error('Please enter a valid email'); return; }
    if (!form.phone.trim()) { toast.error('Phone is required'); return; }
    if (!/^[6-9]\d{9}$/.test(form.phone)) { toast.error('Please enter a valid 10-digit Indian mobile number'); return; }
    if (!form.subject) { toast.error('Please select a subject'); return; }
    if (!form.message.trim()) { toast.error('Message is required'); return; }

    setLoading(true);
    const messageWithSubject = `[${form.subject}] ${form.message.trim()}`;
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: messageWithSubject,
      source_page: 'contact',
    };

    const [supaRes, notifyRes] = await Promise.allSettled([
      supabase.from('enquiries').insert(payload),
      notifyAdminSrv({
        data: { subject: `[HSD] Contact Form - ${form.name.trim() || 'Anonymous'}`, ...payload },
      }),
    ]);
    setLoading(false);

    const supaOk = supaRes.status === 'fulfilled' && !supaRes.value.error;
    const notifyOk = notifyRes.status === 'fulfilled' && notifyRes.value === true;

    if (supaOk || notifyOk) {
      setSubmittedName(form.name.trim());
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      setThankYouOpen(true);
    } else {
      toast.error('Failed to send. Please try again.');
    }
  };

  return (
    <>
      <SEOHead
        title="Contact HomSofaDecor - Sofa Showroom in HBR Layout"
        description="Call, WhatsApp or visit our HBR Layout sofa showroom in Bangalore. Free consultation on custom sofas, upholstery & delivery across Bengaluru."
        keywords="sofa showroom hbr layout, sofa shop nagawara, sofa kalyan nagar, sofa kammanahalli, sofa hennur, sofa hebbal, sofa indiranagar, furniture shop bangalore contact, homsofadecor phone"
        canonicalPath="/contact"
      />
      <FurnitureStoreSchema />
      <FAQSchema faqs={contactFaqs} />
      <BreadcrumbSchema items={[{ name: 'Home', url: '/' }, { name: 'Contact', url: '/contact' }]} />
      <ThankYouDialog
        open={thankYouOpen}
        onOpenChange={setThankYouOpen}
        name={submittedName}
        message="We've received your message and will respond within 2-4 business hours. Meanwhile, explore our handcrafted sofa collection."
      />

      <section className="py-4">
        <div className="container mx-auto px-4">
          <nav className="text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-secondary">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Contact</span>
          </nav>

          <div className="text-center mb-12">
            <p className="text-secondary font-medium tracking-widest text-sm mb-2 uppercase">Get in Touch</p>
            <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground">Contact HOMSOFADECOR - Get a Free Sofa Consultation</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto mb-16">
            {/* Form */}
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-secondary font-medium mb-2">01 / Send a message</p>
              <h2 className="font-heading text-2xl font-semibold text-foreground mb-6">Tell us about your space</h2>
              <div className="relative rounded-3xl bg-gradient-to-br from-background via-background to-secondary/5 border border-border shadow-xl p-6 md:p-8 overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary" />
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input className="pl-10 h-11 rounded-xl" placeholder="Your Name *" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required maxLength={100} />
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input className="pl-10 h-11 rounded-xl" type="email" placeholder="Your Email *" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required maxLength={255} />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Input className="pl-10 h-11 rounded-xl" placeholder="Your Phone (10 digits) *" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))} required />
                  </div>
                  <div className="relative">
                    <Tag className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
                    <Select value={form.subject} onValueChange={v => setForm(p => ({ ...p, subject: v }))} required>
                      <SelectTrigger className="pl-10 h-11 rounded-xl"><SelectValue placeholder="Select Subject *" /></SelectTrigger>
                      <SelectContent>
                        {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="relative">
                    <MessageSquare className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <Textarea className="pl-10 rounded-xl" placeholder="Your Message *" rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required maxLength={1000} />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full h-12 rounded-full bg-gradient-to-r from-primary to-primary/85 hover:from-primary/95 hover:to-primary/80 text-primary-foreground font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all gap-2"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                  <p className="text-[11px] text-muted-foreground text-center pt-1">
                    We respect your privacy - your details stay with us.
                  </p>
                </form>
              </div>
            </div>

            {/* Contact Details */}
            <div className="space-y-6">
              <h2 className="font-heading text-xl font-semibold text-foreground mb-6">Contact Information</h2>
              <div className="flex items-start gap-4">
                <div className="bg-muted rounded-lg p-3"><MapPin className="h-5 w-5 text-secondary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Address</p>
                  <a href={GOOGLE_MAPS_URL} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-secondary">
                    {ADDRESS_LINE_1},<br />{ADDRESS_LINE_2}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-muted rounded-lg p-3"><Phone className="h-5 w-5 text-secondary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Phone</p>
                  <a href={`tel:${PHONE_PRIMARY_TEL}`} className="text-muted-foreground hover:text-secondary block">{PHONE_PRIMARY}</a>
                  <a href={`tel:${PHONE_SECONDARY_TEL}`} className="text-muted-foreground hover:text-secondary block">{PHONE_SECONDARY}</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-muted rounded-lg p-3"><Mail className="h-5 w-5 text-secondary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Email</p>
                  <a href={`mailto:${EMAIL}`} className="text-muted-foreground hover:text-secondary">{EMAIL}</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-muted rounded-lg p-3"><Clock className="h-5 w-5 text-secondary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Working Hours</p>
                  <p className="text-muted-foreground">Mon-Sat: {HOURS.monSat.label}</p>
                  <p className="text-muted-foreground">Sun: {HOURS.sunday.label}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="bg-muted rounded-lg p-3"><MessageCircle className="h-5 w-5 text-secondary" /></div>
                <div>
                  <p className="font-semibold text-foreground">Follow Us</p>
                  <div className="flex gap-3 mt-1">
                    <a href={`https://wa.me/${PHONE_PRIMARY_WA}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-secondary"><MessageCircle className="h-5 w-5" /></a>
                    <a href={SOCIAL.instagram} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-secondary"><Instagram className="h-5 w-5" /></a>
                    <a href={SOCIAL.facebook} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-secondary"><Facebook className="h-5 w-5" /></a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Google Maps */}
          <div className="mb-16">
            <h2 className="font-heading text-xl font-semibold text-foreground text-center mb-6">Find Us</h2>
            <div className="rounded-lg overflow-hidden border border-border">
              <iframe
                title={`${BUSINESS_NAME} showroom location on Google Maps`}
                src={GOOGLE_MAPS_EMBED_URL}
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Service Areas */}
          <div className="mb-16">
            <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-3">Areas We Serve Across Bengaluru</h2>
            <p className="text-sm text-muted-foreground text-center max-w-2xl mx-auto mb-8">
              Free home measurement, fabric sample visits, and doorstep sofa delivery &amp; installation from our HBR Layout workshop.{' '}
              <Link to="/sofa-delivery-bangalore-areas" className="text-secondary hover:underline font-medium">View delivery timelines →</Link>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {BENGALURU_SERVICE_AREA_GROUPS.map((group) => (
                <div key={group.zone} className="rounded-lg border border-border bg-muted/30 p-4">
                  <h3 className="font-heading font-semibold text-foreground text-sm mb-2">{group.zone}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{group.areas.join(', ')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto mb-12">
            <h2 className="font-heading text-2xl font-bold text-foreground text-center mb-8">Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="w-full">
              {contactFaqs.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>
    </>
  );
};

export default Contact;
