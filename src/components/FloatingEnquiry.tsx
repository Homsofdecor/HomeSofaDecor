import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { notifyAdminFn } from '@/lib/notify.functions';
import { toast } from 'sonner';
import { X, MessageCircle, Send, User, Phone, Mail, MessageSquare } from 'lucide-react';
import ThankYouDialog from './ThankYouDialog';
import { track } from '@/lib/analytics';
import { PHONE_PRIMARY_WA } from '@/config/business';

interface FloatingEnquiryProps {
  /** True on routes with their own fixed-bottom bar (ProductDetail's mobile
   * sticky purchase bar) so this control doesn't render on top of it. */
  liftForStickyBar?: boolean;
}

const FloatingEnquiry = ({ liftForStickyBar }: FloatingEnquiryProps) => {
  const notifyAdminSrv = useServerFn(notifyAdminFn);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [submittedName, setSubmittedName] = useState('');

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^[6-9]\d{9}$/.test(form.phone.trim())) errs.phone = 'Enter valid 10-digit number';
    // Email is optional here: phone is already required, and the panel
    // offers a direct WhatsApp link - either is enough to follow up on.
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email';
    if (!form.message.trim()) errs.message = 'Message is required';
    else if (form.message.trim().length < 10) errs.message = 'Min 10 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      message: form.message.trim(),
      source_page: window.location.pathname,
    };

    const [supaRes, notifyRes] = await Promise.allSettled([
      supabase.from('enquiries').insert({
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        message: payload.message,
        source_page: payload.source_page,
      }),
      notifyAdminSrv({ data: { subject: `[HSD] Floating Enquiry - ${payload.name}`, ...payload } }),
    ]);

    setLoading(false);

    const supaOk = supaRes.status === 'fulfilled' && !supaRes.value.error;
    const notifyOk = notifyRes.status === 'fulfilled' && notifyRes.value === true;

    if (supaOk || notifyOk) {
      // Every other lead form only fires a conversion event by redirecting
      // to /thank-you (see that page's own comment) - this panel shows a
      // dialog in place instead, so it never redirects there and was never
      // counted as a conversion at all. Firing the exact same pair of calls
      // here, at the same confirmed-success point, closes that gap instead
      // of inventing a third, different event name. No PII in either call.
      const w = window as any;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: 'lead_submit' });
      track.lead();

      setSubmittedName(payload.name);
      setForm({ name: '', phone: '', email: '', message: '' });
      setErrors({});
      setOpen(false);
      setTimeout(() => setThankYouOpen(true), 250);
    } else {
      toast.error('Something went wrong. Please try again.');
    }
  };

  const update = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  return (
    <div className={`fixed right-6 z-50 ${liftForStickyBar ? 'bottom-24 lg:bottom-6' : 'bottom-6'}`}>
      {/* Enquiry Panel */}
      <div
        className={`absolute bottom-20 right-0 w-[340px] sm:w-[380px] transition-all duration-300 origin-bottom-right ${
          open ? 'scale-100 opacity-100 pointer-events-auto' : 'scale-90 opacity-0 pointer-events-none'
        }`}
      >
        <div className="rounded-2xl border border-white/20 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary/90 to-accent/80 backdrop-blur-xs px-5 py-4">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4 text-white" />
            </button>
            <h3 className="text-white font-heading font-semibold text-lg">Quick Enquiry</h3>
            <p className="text-white/70 text-xs mt-0.5">We'll get back to you within 24 hours</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            {/* Name */}
            <div>
              <label htmlFor="fe-name" className="block text-xs font-medium text-foreground mb-1 ml-1">
                Your Name <span className="text-red-500">*</span>
              </label>
              <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 bg-white/50 dark:bg-white/5 backdrop-blur-xs transition-colors ${errors.name ? 'border-red-400' : 'border-white/30 focus-within:border-primary/50'}`}>
                <User className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                <input
                  id="fe-name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={e => update('name', e.target.value)}
                  maxLength={100}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'fe-name-error' : undefined}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-hidden"
                />
              </div>
              {errors.name && <p id="fe-name-error" className="text-[11px] text-red-500 mt-1 ml-1">{errors.name}</p>}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="fe-phone" className="block text-xs font-medium text-foreground mb-1 ml-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 bg-white/50 dark:bg-white/5 backdrop-blur-xs transition-colors ${errors.phone ? 'border-red-400' : 'border-white/30 focus-within:border-primary/50'}`}>
                <Phone className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                <input
                  id="fe-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? 'fe-phone-error' : undefined}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-hidden"
                />
              </div>
              {errors.phone && <p id="fe-phone-error" className="text-[11px] text-red-500 mt-1 ml-1">{errors.phone}</p>}
            </div>

            {/* Email - optional: phone plus the WhatsApp link below are
                already enough to follow up on. */}
            <div>
              <label htmlFor="fe-email" className="block text-xs font-medium text-foreground mb-1 ml-1">
                Email <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <div className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 bg-white/50 dark:bg-white/5 backdrop-blur-xs transition-colors ${errors.email ? 'border-red-400' : 'border-white/30 focus-within:border-primary/50'}`}>
                <Mail className="h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
                <input
                  id="fe-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => update('email', e.target.value)}
                  maxLength={255}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'fe-email-error' : undefined}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-hidden"
                />
              </div>
              {errors.email && <p id="fe-email-error" className="text-[11px] text-red-500 mt-1 ml-1">{errors.email}</p>}
            </div>

            {/* Message */}
            <div>
              <label htmlFor="fe-message" className="block text-xs font-medium text-foreground mb-1 ml-1">
                Your Message <span className="text-red-500">*</span>
              </label>
              <div className={`flex gap-2.5 rounded-xl border px-3 py-2.5 bg-white/50 dark:bg-white/5 backdrop-blur-xs transition-colors ${errors.message ? 'border-red-400' : 'border-white/30 focus-within:border-primary/50'}`}>
                <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                <textarea
                  id="fe-message"
                  value={form.message}
                  onChange={e => update('message', e.target.value)}
                  maxLength={1000}
                  rows={3}
                  required
                  aria-required="true"
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? 'fe-message-error' : undefined}
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-hidden resize-none"
                />
              </div>
              {errors.message && <p id="fe-message-error" className="text-[11px] text-red-500 mt-1 ml-1">{errors.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground font-medium text-sm py-3 transition-all shadow-lg shadow-primary/20 disabled:opacity-60"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Enquiry
                </>
              )}
            </button>

            {/* WhatsApp alt */}
            <a
              href={`https://wa.me/${PHONE_PRIMARY_WA}?text=Hi%2C%20I'm%20interested%20in%20your%20sofa%20collection.%20Can%20you%20help%20me%3F`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-xs text-muted-foreground hover:text-green-600 transition-colors pt-1"
            >
              <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              Or chat on WhatsApp
            </a>
            <p className="text-[10px] text-center text-muted-foreground/70 pt-1">
              Trusted by 100+ Bengaluru homes
            </p>
          </form>
        </div>
      </div>

      {/* Floating trigger button - round on mobile, pill on desktop */}
      <button
        onClick={() => setOpen(prev => !prev)}
        className={`group relative flex items-center justify-center shadow-xl transition-all duration-300 ${
          open
            ? 'w-14 h-14 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border border-white/30'
            : 'w-14 h-14 rounded-full md:w-auto md:h-auto md:rounded-xl md:px-5 md:py-3.5 bg-gradient-to-br from-primary to-primary/80 hover:shadow-2xl hover:shadow-primary/30 hover:scale-105'
        }`}
        aria-label={open ? 'Close enquiry form' : 'Open enquiry form'}
      >
        {open ? (
          <X className="h-6 w-6 text-foreground" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6 md:h-5 md:w-5 text-primary-foreground" />
            <span className="hidden md:inline text-primary-foreground font-medium text-sm ml-2">HomSofaDecor</span>
          </>
        )}
        {/* Pulse ring - mobile only */}
        {!open && (
          <span className="absolute inset-0 rounded-full md:rounded-xl bg-primary/30 animate-ping" style={{ animationDuration: '2s' }} />
        )}
      </button>
      <ThankYouDialog
        open={thankYouOpen}
        onOpenChange={setThankYouOpen}
        name={submittedName}
        message="Your enquiry is in - our team will reach out within 24 hours. Take a look at our latest collection while you wait."
      />
    </div>
  );
};

export default FloatingEnquiry;
