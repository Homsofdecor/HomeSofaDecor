import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  BreadcrumbSchema,
  FurnitureStoreSchema,
  FAQSchema,
} from "@/components/SchemaMarkup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  MessageSquare,
  Send,
  ShieldCheck,
  Tag,
  User,
  ArrowUpRight,
} from "lucide-react";
import { useState } from "react";
import { useServerFn } from "@/lib/use-server-fn";
import { supabase } from "@/integrations/supabase/client";
import { notifyAdminFn } from "@/lib/next-actions";
import { toast } from "sonner";
import { Link } from "@/lib/router-compat";
import ThankYouDialog from "@/components/ThankYouDialog";
import { SOCIAL_LINKS } from "@/components/SocialLinks";
import { cn } from "@/lib/utils";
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
} from "@/config/business";

const contactFaqs = [
  {
    q: "Can I visit your showroom without an appointment?",
    a: `Yes, you can walk in during our working hours - ${HOURS_SUMMARY}. We recommend calling ahead if you want a dedicated consultation.`,
  },
  {
    q: "Which areas in Bengaluru do you deliver to?",
    a: "We deliver across all areas of Bengaluru. For addresses within Bengaluru (pincode starting with 560), delivery is free. For locations outside Bengaluru, a shipping charge of ₹500 applies.",
  },
  {
    q: "How quickly will you respond to my enquiry?",
    a: `We aim to respond to all enquiries within 2-4 hours during business hours. For urgent requests, please call us directly at ${PHONE_PRIMARY}.`,
  },
];

const subjects = [
  "General Enquiry",
  "Custom Sofa Quote",
  "Upholstery Service",
  "Bulk Order",
  "Other",
];

const LABEL_CLASS = "mb-1.5 block text-[13px] font-semibold text-foreground";
const FIELD_CLASS =
  "h-12 rounded-xl border-border bg-background/70 text-sm text-foreground shadow-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-secondary focus-visible:ring-2 focus-visible:ring-secondary/25 focus-visible:ring-offset-0";
const ICON_CLASS =
  "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground";
const INFO_LINK =
  "text-sm leading-relaxed text-primary-foreground/85 transition-colors hover:text-[hsl(36_62%_74%)]";

const Contact = () => {
  const notifyAdminSrv = useServerFn(notifyAdminFn);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [submittedName, setSubmittedName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email");
      return;
    }
    if (!form.phone.trim()) {
      toast.error("Phone is required");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    if (!form.subject) {
      toast.error("Please select a subject");
      return;
    }
    if (!form.message.trim()) {
      toast.error("Message is required");
      return;
    }

    setLoading(true);
    const messageWithSubject = `[${form.subject}] ${form.message.trim()}`;
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: messageWithSubject,
      source_page: "contact",
    };

    const [supaRes, notifyRes] = await Promise.allSettled([
      supabase.from("enquiries").insert(payload),
      notifyAdminSrv({
        data: {
          subject: `[HSD] Contact Form - ${form.name.trim() || "Anonymous"}`,
          ...payload,
        },
      }),
    ]);
    setLoading(false);

    const supaOk = supaRes.status === "fulfilled" && !supaRes.value.error;
    const notifyOk =
      notifyRes.status === "fulfilled" && notifyRes.value === true;

    if (supaOk || notifyOk) {
      setSubmittedName(form.name.trim());
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
      setThankYouOpen(true);
    } else {
      toast.error("Failed to send. Please try again.");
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
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Contact", url: "/contact" },
        ]}
      />
      <ThankYouDialog
        open={thankYouOpen}
        onOpenChange={setThankYouOpen}
        name={submittedName}
        message="We've received your message and will respond within 2-4 business hours. Meanwhile, explore our handcrafted sofa collection."
      />

      {/* Page header */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/[0.06] via-background to-secondary/[0.09]">
        <div
          className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-secondary/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="container relative mx-auto px-4 py-7 md:py-9">
          <div>
            <Breadcrumbs
              items={[{ name: "Home", href: "/" }, { name: "Contact" }]}
              className="mb-4"
            />
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
              Get in Touch
            </p>
            <h1 className="max-w-3xl font-heading text-3xl font-bold leading-[1.15] text-foreground text-balance sm:text-4xl lg:text-[2.6rem]">
              Contact HOMSOFADECOR - Get a Free Sofa Consultation
            </h1>
          </div>
        </div>
      </section>

      {/* Contact info + form */}
      <section className="container mx-auto px-4 py-8 md:py-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-7">
          {/* Contact information */}
          <div className="relative flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] p-5 text-primary-foreground shadow-[0_30px_70px_-42px_rgba(24,46,36,0.75)] sm:p-7 lg:col-span-5">
            <div
              className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[hsl(36_55%_55%)]/15 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-12 h-52 w-52 rounded-full bg-[hsl(36_55%_55%)]/10 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-1 flex-col">
              <span
                className="mb-3 block h-px w-9 bg-[hsl(36_60%_68%)]"
                aria-hidden="true"
              />
              <h2 className="mb-1.5 font-heading text-2xl font-bold text-primary-foreground">
                Contact Information
              </h2>
              <p className="mb-6 max-w-sm text-sm leading-relaxed text-primary-foreground/70">
                Free consultation on custom sofas, upholstery &amp; delivery
                across Bengaluru.
              </p>

              <ul className="space-y-5">
                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.07] text-[hsl(36_62%_74%)]">
                    <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_62%_74%)]">
                      Address
                    </p>
                    <a
                      href={GOOGLE_MAPS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={INFO_LINK}
                    >
                      {ADDRESS_LINE_1},<br />
                      {ADDRESS_LINE_2}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.07] text-[hsl(36_62%_74%)]">
                    <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_62%_74%)]">
                      Phone
                    </p>
                    <a
                      href={`tel:${PHONE_PRIMARY_TEL}`}
                      className={cn(INFO_LINK, "block")}
                    >
                      {PHONE_PRIMARY}
                    </a>
                    <a
                      href={`tel:${PHONE_SECONDARY_TEL}`}
                      className={cn(INFO_LINK, "block")}
                    >
                      {PHONE_SECONDARY}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.07] text-[hsl(36_62%_74%)]">
                    <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_62%_74%)]">
                      Email
                    </p>
                    <a
                      href={`mailto:${EMAIL}`}
                      className={cn(INFO_LINK, "break-all")}
                    >
                      {EMAIL}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.07] text-[hsl(36_62%_74%)]">
                    <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_62%_74%)]">
                      Working Hours
                    </p>
                    <p className={INFO_LINK}>Mon-Sat: {HOURS.monSat.label}</p>
                    <p className={INFO_LINK}>Sun: {HOURS.sunday.label}</p>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.07] text-[hsl(36_62%_74%)]">
                    <MessageCircle
                      className="h-[18px] w-[18px]"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_62%_74%)]">
                      Follow Us
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {SOCIAL_LINKS.map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-primary-foreground/15 bg-primary-foreground/[0.07] text-primary-foreground/85 transition-colors hover:border-secondary hover:bg-secondary hover:text-secondary-foreground"
                        >
                          {s.icon}
                        </a>
                      ))}
                    </div>
                  </div>
                </li>
              </ul>

              <div className="mt-auto flex flex-wrap gap-3 border-t border-primary-foreground/10 pt-6">
                <a
                  href={`tel:${PHONE_PRIMARY_TEL}`}
                  className="inline-flex min-w-[136px] flex-1 items-center justify-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground shadow-lg shadow-black/20 transition-colors hover:bg-secondary/90"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Now
                </a>
                <a
                  href={`https://wa.me/${PHONE_PRIMARY_WA}?text=${encodeURIComponent("Hi HomSofaDecor, I would like to know more about your sofas.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-[136px] flex-1 items-center justify-center gap-2 rounded-full border border-[#25D366]/60 bg-[#25D366]/15 px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card p-5 shadow-[0_28px_70px_-46px_rgba(24,46,36,0.55)] sm:p-7 lg:col-span-7">
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary"
              aria-hidden="true"
            />
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
              Send a message
            </p>
            <h2 className="mb-5 font-heading text-2xl font-bold text-foreground md:text-[28px]">
              Tell us about your space
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={LABEL_CLASS}>
                    Your Name <span className="text-secondary">*</span>
                  </label>
                  <div className="relative">
                    <User className={ICON_CLASS} aria-hidden="true" />
                    <Input
                      id="contact-name"
                      name="name"
                      autoComplete="name"
                      className={cn(FIELD_CLASS, "pl-10")}
                      placeholder="Ananya Rao"
                      value={form.name}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, name: e.target.value }))
                      }
                      required
                      maxLength={100}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-phone" className={LABEL_CLASS}>
                    Phone (10 digits) <span className="text-secondary">*</span>
                  </label>
                  <div className="relative">
                    <Phone className={ICON_CLASS} aria-hidden="true" />
                    <Input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className={cn(FIELD_CLASS, "pl-10")}
                      placeholder="98765 43210"
                      value={form.phone}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }))
                      }
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-email" className={LABEL_CLASS}>
                    Your Email <span className="text-secondary">*</span>
                  </label>
                  <div className="relative">
                    <Mail className={ICON_CLASS} aria-hidden="true" />
                    <Input
                      id="contact-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className={cn(FIELD_CLASS, "pl-10")}
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, email: e.target.value }))
                      }
                      required
                      maxLength={255}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className={LABEL_CLASS}>
                    Subject <span className="text-secondary">*</span>
                  </label>
                  <div className="relative">
                    <Tag
                      className={cn(ICON_CLASS, "z-10")}
                      aria-hidden="true"
                    />
                    <Select
                      value={form.subject}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, subject: v }))
                      }
                      required
                    >
                      <SelectTrigger
                        id="contact-subject"
                        className="h-12 rounded-xl border-border bg-background/70 pl-10 pr-3 text-sm text-foreground shadow-none transition-colors focus:border-secondary focus:ring-2 focus:ring-secondary/25 focus:ring-offset-0 data-[placeholder]:text-muted-foreground/70"
                      >
                        <SelectValue placeholder="Select Subject" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border-border/70">
                        {subjects.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className={LABEL_CLASS}>
                  Your Message <span className="text-secondary">*</span>
                </label>
                <div className="relative">
                  <MessageSquare
                    className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Textarea
                    id="contact-message"
                    name="message"
                    className={cn(
                      FIELD_CLASS,
                      "min-h-[128px] resize-y py-3 pl-10",
                    )}
                    placeholder="Tell us about the sofa, size, fabric and timeline..."
                    rows={5}
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                    required
                    maxLength={1000}
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full gap-2 rounded-full bg-gradient-to-r from-primary to-primary/85 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-primary/95 hover:to-primary/80 hover:shadow-xl hover:shadow-primary/30"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"
                      aria-hidden="true"
                    />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Message
                  </>
                )}
              </Button>

              <p className="flex items-center justify-center gap-1.5 pt-0.5 text-center text-xs text-muted-foreground">
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-secondary"
                  aria-hidden="true"
                />
                We respect your privacy - your details stay with us.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Find us */}
      <section className="container mx-auto px-4 pb-8 md:pb-10">
        <div>
          <div className="mb-5">
            <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
              Find Us
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Walk in to feel the fabrics and test the cushioning at our HBR
              Layout showroom.
            </p>
          </div>

          <div className="grid gap-0 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_26px_65px_-48px_rgba(24,46,36,0.55)] lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:col-span-5">
              <div>
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/10 text-secondary ring-1 ring-inset ring-secondary/15">
                  <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[15px] font-semibold leading-relaxed text-foreground transition-colors hover:text-secondary"
                >
                  {ADDRESS_LINE_1},
                  <br />
                  {ADDRESS_LINE_2}
                </a>
                <div className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Clock
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    Mon-Sat: {HOURS.monSat.label}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    Sun: {HOURS.sunday.label}
                  </p>
                </div>
              </div>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-fit items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"
              >
                Open in Google Maps
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="relative min-h-[280px] bg-muted sm:min-h-[320px] lg:col-span-7 lg:min-h-[360px]">
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-secondary/20 bg-secondary/10">
                  <MapPin
                    className="h-5 w-5 text-secondary"
                    aria-hidden="true"
                  />
                </div>
                <p className="max-w-xs text-sm font-semibold text-foreground">
                  {ADDRESS_LINE_1}, {ADDRESS_LINE_2}
                </p>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Open in Google Maps
                </a>
              </div>
              <iframe
                title={`${BUSINESS_NAME} showroom location on Google Maps`}
                src={GOOGLE_MAPS_EMBED_URL}
                className="absolute inset-0 h-full w-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Service areas */}
      <section className="border-y border-border bg-muted/40">
        <div className="container mx-auto px-4 py-9 md:py-11">
          <div>
            <div className="mx-auto mb-6 max-w-2xl text-center">
              <h2 className="mb-2.5 font-heading text-2xl font-bold text-foreground md:text-3xl">
                Areas We Serve Across Bengaluru
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground md:text-[15px]">
                Free home measurement, fabric sample visits, and doorstep sofa
                delivery &amp; installation from our HBR Layout workshop.{" "}
                <Link
                  to="/sofa-delivery-bangalore-areas"
                  className="font-medium text-secondary underline decoration-secondary/40 underline-offset-[3px] transition-colors hover:text-primary hover:decoration-primary"
                >
                  View delivery timelines →
                </Link>
              </p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
              {BENGALURU_SERVICE_AREA_GROUPS.map((group, i) => (
                <div
                  key={group.zone}
                  className={cn(
                    "rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-40px_rgba(24,46,36,0.5)] sm:p-5",
                    i < 3 ? "lg:col-span-2" : "lg:col-span-3",
                    i === 4 && "sm:col-span-2",
                  )}
                >
                  <h3 className="mb-1.5 flex items-center gap-2 font-heading text-base font-semibold text-foreground">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    {group.zone}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {group.areas.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 py-9 md:py-12">
        <div>
          <div className="mb-6 text-center md:mb-8">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">
              Got Questions?
            </p>
            <h2 className="font-heading text-2xl font-semibold text-foreground text-balance md:text-3xl lg:text-4xl">
              Frequently Asked Questions
            </h2>
            <span
              className="mx-auto mt-3.5 block h-px w-12 bg-secondary/60"
              aria-hidden="true"
            />
          </div>
          <Accordion type="single" collapsible className="w-full space-y-3">
            {contactFaqs.map((f, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="rounded-2xl border border-border/70 bg-card px-5 shadow-none transition-shadow data-[state=open]:shadow-[0_16px_40px_-28px_rgba(24,46,36,0.45)] sm:px-6"
              >
                <AccordionTrigger className="py-4 text-left font-body text-[15px] font-semibold text-foreground transition-colors hover:text-primary hover:no-underline sm:py-[18px] sm:text-base [&[data-state=open]]:text-primary [&>svg]:text-secondary">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
};

export default Contact;
