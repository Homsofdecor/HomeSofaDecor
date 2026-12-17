import { Link } from "@/lib/router-compat";
import { Phone, Mail, MapPin, ArrowRight, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  ADDRESS_LINE_1,
  ADDRESS_LINE_2,
  EMAIL,
  GOOGLE_MAPS_URL,
  GOOGLE_REVIEW_URL,
  PHONE_PRIMARY,
  PHONE_PRIMARY_TEL,
} from "@/config/business";
import { useState } from "react";
import { useServerFn } from "@/lib/use-server-fn";
import { notifyAdminFn } from "@/lib/next-actions";
import { toast } from "sonner";
import ThankYouDialog from "@/components/ThankYouDialog";
import OptimizedImage from "@/components/OptimizedImage";

const socialLinks = [
  {
    href: "https://www.facebook.com/profile.php?id=100089919216245",
    label: "Facebook",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    href: "https://instagram.com/homsofadecor",
    label: "Instagram",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    href: "https://youtube.com/@homsofadecor",
    label: "YouTube",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    href: "https://www.pinterest.com/shoaibfaraz7860/?invite_code=549e455fd27340c1a8133df3fe290b2f&sender=951596733673135880",
    label: "Pinterest",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12.017 24 18.635 24 24.001 18.633 24.001 12.013 24.001 5.367 18.635 0 12.017 0z" />
      </svg>
    ),
  },
  {
    href: "https://www.linkedin.com/in/shoaib-khan-429858317/",
    label: "LinkedIn",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    href: "https://x.com/ShoaibK58867369",
    label: "X",
    icon: (
      <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
];

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const notifyAdminSrv = useServerFn(notifyAdminFn);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSubscribing(true);

    const [supaRes, notifyRes] = await Promise.allSettled([
      supabase.from("subscribers").insert({ email: trimmed }),
      notifyAdminSrv({
        data: {
          subject: `[HSD] Newsletter Subscriber - ${trimmed}`,
          email: trimmed,
          source: "newsletter",
        },
      }),
    ]);

    setSubscribing(false);

    const supaOk = supaRes.status === "fulfilled" && !supaRes.value.error;
    const supaError =
      supaRes.status === "fulfilled" ? supaRes.value.error : null;
    const notifyOk =
      notifyRes.status === "fulfilled" && notifyRes.value === true;

    if (supaError?.code === "23505") {
      toast.info("You are already subscribed!");
    } else if (supaOk || notifyOk) {
      setEmail("");
      setThankYouOpen(true);
    } else {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-10 md:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <OptimizedImage
                src="/logo.png"
                alt="HOMSOFADECOR"
                className="h-12 w-auto object-contain"
                width={160}
                height={48}
              />
              <span className="font-heading text-lg font-bold text-primary-foreground tracking-tight">
                HomSofaDecor
              </span>
            </div>
            <p className="text-sm opacity-70 mb-5 leading-relaxed">
              Premium handcrafted sofas and furniture, made in Bengaluru with
              10+ years of passion, precision, and craftsmanship.
            </p>
            <div className="flex items-center gap-3">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full bg-primary-foreground/10 flex items-center justify-center hover:bg-secondary hover:text-secondary-foreground transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>
                <Link
                  to="/about-homsofadecor"
                  className="hover:text-secondary transition-colors"
                >
                  About Homsofadecor
                </Link>
              </li>
              <li>
                <Link
                  to="/shoaib-khan-founder"
                  className="hover:text-secondary transition-colors"
                >
                  Founder - Shoaib Khan
                </Link>
              </li>
              <li>
                <Link
                  to="/our-craftsmanship"
                  className="hover:text-secondary transition-colors"
                >
                  Our Craftsmanship
                </Link>
              </li>
              <li>
                <Link
                  to="/customer-reviews"
                  className="hover:text-secondary transition-colors"
                >
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link
                  to="/gallery"
                  className="hover:text-secondary transition-colors"
                >
                  Gallery
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-secondary transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  to="/sofa-shop-hbr-layout"
                  className="hover:text-secondary transition-colors"
                >
                  HBR Layout Showroom
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-secondary transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Our Sofas */}
          <div>
            <h4 className="font-heading text-lg font-semibold mb-4">
              Shop Sofas
            </h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>
                <Link
                  to="/sofa-sets-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Sofa Sets in Bengaluru
                </Link>
              </li>
              <li>
                <Link
                  to="/l-shape-sofa-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  L-Shape Sofas
                </Link>
              </li>
              <li>
                <Link
                  to="/recliner-sofa-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Recliner Sofas
                </Link>
              </li>
              <li>
                <Link
                  to="/wooden-sofa-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Wooden Sofas
                </Link>
              </li>
              <li>
                <Link
                  to="/sofa-cum-bed-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Sofa Cum Beds
                </Link>
              </li>
              <li>
                <Link
                  to="/custom-sofa-manufacturers-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Custom Sofa Manufacturing
                </Link>
              </li>
              <li>
                <Link
                  to="/sofa-upholstery-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Sofa Upholstery
                </Link>
              </li>
              <li>
                <Link
                  to="/sofa-set-price-bengaluru"
                  className="hover:text-secondary transition-colors"
                >
                  Sofa Price Guide
                </Link>
              </li>
              <li className="pt-2 border-t border-primary-foreground/10 mt-2">
                <Link
                  to="/products"
                  className="hover:text-secondary transition-colors font-medium"
                >
                  → Browse all products
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading text-lg font-semibold mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>
                <Link
                  to="/request-quote"
                  className="hover:text-secondary transition-colors"
                >
                  Request a Quote
                </Link>
              </li>
              <li>
                <Link
                  to="/book-showroom-visit"
                  className="hover:text-secondary transition-colors"
                >
                  Book Showroom Visit
                </Link>
              </li>
              <li>
                <Link
                  to="/sofa-delivery-bangalore-areas"
                  className="hover:text-secondary transition-colors"
                >
                  Bengaluru Delivery
                </Link>
              </li>
              <li>
                <Link
                  to="/track-order"
                  className="hover:text-secondary transition-colors"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="hover:text-secondary transition-colors"
                >
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping-policy"
                  className="hover:text-secondary transition-colors"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/returns-policy"
                  className="hover:text-secondary transition-colors"
                >
                  Returns &amp; Refunds
                </Link>
              </li>
              <li className="pt-3 mt-2 border-t border-primary-foreground/10 flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-secondary transition-colors"
                >
                  {ADDRESS_LINE_1},<br />
                  {ADDRESS_LINE_2}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" />
                <a
                  href={`tel:${PHONE_PRIMARY_TEL}`}
                  className="hover:text-secondary transition-colors"
                >
                  {PHONE_PRIMARY}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" />
                <a
                  href={`mailto:${EMAIL}`}
                  className="hover:text-secondary transition-colors"
                >
                  {EMAIL}
                </a>
              </li>
              <li className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium px-3 py-1.5 hover:bg-secondary/90 transition-colors"
                >
                  <Star className="h-3.5 w-3.5" aria-hidden="true" /> Review us
                  on Google
                </a>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs hover:text-secondary underline-offset-2 hover:underline transition-colors"
                >
                  See our Google reviews
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="mt-6">
              <h5 className="text-sm font-semibold mb-1">Newsletter</h5>
              <p className="text-xs opacity-60 mb-3">
                Get launch drops & 10% off your first order.
              </p>
              <form onSubmit={handleSubscribe} className="relative group">
                <div className="flex items-center rounded-full bg-primary-foreground/10 border border-primary-foreground/20 backdrop-blur-xs pr-1 focus-within:border-secondary/60 focus-within:bg-primary-foreground/15 transition-colors">
                  <Mail className="h-4 w-4 ml-4 text-primary-foreground/50 shrink-0" />
                  <input
                    type="email"
                    aria-label="Email address for newsletter"
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={255}
                    className="flex-1 bg-transparent text-sm text-primary-foreground placeholder:text-primary-foreground/70 outline-hidden px-3 py-2.5 min-w-0"
                  />
                  <button
                    type="submit"
                    disabled={subscribing}
                    aria-label="Subscribe"
                    className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-secondary text-secondary-foreground text-xs font-medium h-8 px-3 sm:px-4 hover:bg-secondary/90 hover:shadow-lg hover:shadow-secondary/30 transition-all disabled:opacity-60"
                  >
                    {subscribing ? (
                      <span className="h-3.5 w-3.5 border-2 border-secondary-foreground border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <span className="hidden sm:inline">Subscribe</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-primary-foreground/20 mt-12 pt-6 pb-3">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs sm:text-sm opacity-80 mb-5">
            <span>Made in Bengaluru</span>
            <span className="opacity-40">·</span>
            <span>Custom-built sofas</span>
            <span className="opacity-40">·</span>
            <span>Showroom in HBR Layout</span>
            <span className="opacity-40">·</span>
            <span>10+ years of craftsmanship</span>
          </div>
        </div>
        <div className="border-t border-primary-foreground/20 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm opacity-60">
          <p>© {new Date().getFullYear()} HOMSOFADECOR. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link
              to="/privacy-policy"
              className="hover:opacity-100 transition-opacity"
            >
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:opacity-100 transition-opacity">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
      <ThankYouDialog
        open={thankYouOpen}
        onOpenChange={setThankYouOpen}
        title="You're on the list!"
        message="Welcome to the HomSofaDecor family. Watch your inbox for new launches, design tips, and your 10% welcome offer."
        ctaLabel="Start Shopping"
      />
    </footer>
  );
};

export default Footer;
