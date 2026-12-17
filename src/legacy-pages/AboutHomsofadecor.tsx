import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";
import {
  BreadcrumbSchema,
  FurnitureStoreSchema,
} from "@/components/SchemaMarkup";
import CTAStrip from "@/components/seo/CTAStrip";
import OptimizedImage from "@/components/OptimizedImage";
import { PLACEHOLDER_IMAGES } from "@/lib/placeholders";
import { Link } from "@/lib/router-compat";
import {
  MapPin,
  Hammer,
  Heart,
  ShieldCheck,
  ArrowRight,
  Calendar,
  TreePine,
  Layers,
  Waves,
  Sparkles,
} from "lucide-react";
import { ADDRESS_FULL, GOOGLE_MAPS_URL, HOURS } from "@/config/business";

const TEXT_LINK =
  "font-medium text-secondary underline decoration-secondary/40 underline-offset-[3px] transition-colors hover:text-primary hover:decoration-primary";

const differentiators = [
  {
    icon: Hammer,
    title: "Made-to-order, not warehouse stock",
    body: "Every sofa is built after you order. No stale stock, no compromise sizes.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent specs",
    body: "Wood species, foam density, fabric grade - on every quote, no surprises.",
  },
  {
    icon: MapPin,
    title: "HBR Layout workshop",
    body: "Visit any day to see where your sofa is built. Same building as our showroom.",
  },
  {
    icon: Heart,
    title: "Lifetime service",
    body: "Re-cushioning, re-upholstery, frame repair - one call to the maker.",
  },
];

const buildSpecs = [
  {
    icon: TreePine,
    label: "Kiln-dried hardwood frames",
    detail: "Seasoned hardwood - never particle board.",
  },
  {
    icon: Layers,
    label: "32-density HR foam",
    detail: "High-resilience foam at minimum, not 24D padding.",
  },
  {
    icon: Waves,
    label: "Sag-resistant suspension",
    detail: "Sinuous-spring or webbing support under every seat.",
  },
  {
    icon: Sparkles,
    label: "Removable cushion covers",
    detail: "Zip-off covers you can actually wash at home.",
  },
];

const AboutHomsofadecor = () => (
  <>
    <SEOHead
      title="About Homsofadecor - Custom Sofa Makers in Bengaluru"
      description="Homsofadecor crafts custom sofas in HBR Layout, Bengaluru. Made-to-order, premium materials, direct from workshop. Meet our team, see our process."
      canonicalPath="/about-homsofadecor"
    />
    <BreadcrumbSchema
      items={[
        { name: "Home", url: "/" },
        { name: "About Homsofadecor", url: "/about-homsofadecor" },
      ]}
    />
    <FurnitureStoreSchema />

    {/* Hero */}
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/[0.06] via-background to-secondary/[0.09]">
      <div
        className="pointer-events-none absolute -top-28 -right-20 h-80 w-80 rounded-full bg-secondary/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-primary/[0.07] blur-3xl"
        aria-hidden="true"
      />
      <div className="container relative mx-auto px-4 py-7 md:py-9 lg:py-10">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Breadcrumbs
              items={[
                { name: "Home", href: "/" },
                { name: "About Homsofadecor" },
              ]}
              className="mb-5"
            />
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-secondary">
              Our Story · Bengaluru
            </p>
            <h1 className="mb-4 font-heading text-3xl font-bold leading-[1.14] text-foreground text-balance sm:text-4xl lg:text-[2.6rem] xl:text-[2.9rem]">
              Premium custom sofas, built in Bengaluru by makers who care
            </h1>
            <p className="mb-6 max-w-xl text-[15px] leading-relaxed text-muted-foreground md:text-base lg:text-[17px]">
              Homsofadecor is an HBR Layout-based custom sofa workshop. We build
              every sofa to order - your dimensions, your fabric, your finish -
              in our own workshop in north-east Bengaluru. No franchise, no
              middleman, no shortcuts.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/book-showroom-visit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/20 transition-all duration-200 hover:bg-primary/90 active:scale-[0.98]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Book a showroom visit
              </Link>
              <Link
                to="/request-quote"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/70 px-5 py-2.5 text-sm font-semibold text-foreground transition-all duration-200 hover:border-secondary/45 hover:text-secondary active:scale-[0.98]"
              >
                Request a quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-border/70 bg-muted shadow-[0_28px_70px_-42px_rgba(24,46,36,0.6)] sm:aspect-[16/9] lg:aspect-[5/4]">
              <OptimizedImage
                src={PLACEHOLDER_IMAGES.hero1}
                alt="Handcrafted premium sofa in a warm Bengaluru living room"
                className="h-full w-full object-cover"
                hero
              />
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-[0_18px_40px_-28px_rgba(24,46,36,0.5)] sm:absolute sm:bottom-4 sm:right-4 sm:mt-0 sm:max-w-[250px] sm:border-white/60 sm:bg-background/95 sm:backdrop-blur-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary ring-1 ring-inset ring-secondary/15">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight text-foreground">
                  Made to order
                </p>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                  Your dimensions. Your fabric. Your finish.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Why we exist */}
    <section className="container mx-auto px-4">
      <div className="grid gap-5 py-8 md:grid-cols-12 md:gap-10 md:py-10">
        <div className="md:col-span-4">
          <h2 className="font-heading text-2xl font-bold text-foreground md:text-3xl">
            Why we exist
          </h2>
          <span
            className="mt-3 block h-px w-10 bg-secondary/60"
            aria-hidden="true"
          />
        </div>
        <div className="space-y-3.5 md:col-span-8">
          <p className="max-w-2xl text-[15px] leading-relaxed text-foreground/85 md:text-[17px]">
            Walk into any sofa showroom in Bengaluru and you'll see the same six
            models in four colours. Most are imported from large factories, sold
            through franchise stores, and marked up 2-3x. The fabric grade and
            foam density are often a mystery. When the sofa sags in 18 months,
            the showroom shrugs.
          </p>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            We started Homsofadecor to do this differently. Every sofa we ship
            is made-to-order in our own HBR Layout workshop. You pick the size,
            fabric, foam grade, leg style. You can visit while it's being built.
            And when it needs re-cushioning in five years, you call the same
            workshop that made it - not a call centre.
          </p>
        </div>
      </div>
    </section>

    {/* What makes a Homsofadecor sofa different */}
    <section className="border-y border-border bg-muted/40">
      <div className="container mx-auto px-4 py-8 md:py-10">
        <div>
          <h2 className="mb-5 font-heading text-2xl font-bold text-foreground md:mb-6 md:text-3xl">
            What makes a Homsofadecor sofa different
          </h2>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {differentiators.map((d) => (
              <div
                key={d.title}
                className="flex items-start gap-3.5 rounded-2xl border border-border/70 bg-card p-4 shadow-[0_18px_45px_-38px_rgba(24,46,36,0.5)] transition-shadow duration-300 hover:shadow-[0_20px_42px_-28px_rgba(24,46,36,0.45)] sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary ring-1 ring-inset ring-secondary/15">
                  <d.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="mb-1 font-heading text-base font-semibold text-foreground sm:text-[17px]">
                    {d.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {d.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Craftsmanship philosophy + spec sheet */}
    <section className="container mx-auto px-4">
      <div className="grid items-center gap-6 py-8 md:py-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <h2 className="mb-3 font-heading text-2xl font-bold text-foreground md:text-3xl">
            Our craftsmanship philosophy
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            We believe a sofa should outlast its first owner. That means
            kiln-dried hardwood frames (not particle board), 32-density HR foam
            at minimum (not the 24D padding used by big-box stores),
            sinuous-spring or webbing suspension that resists sag, and removable
            cushion covers you can actually wash. Read more about our{" "}
            <Link to="/our-craftsmanship" className={TEXT_LINK}>
              manufacturing process
            </Link>
            .
          </p>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-[0_26px_60px_-42px_rgba(24,46,36,0.55)] sm:p-6">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              What's inside every Homsofadecor sofa
            </h3>
            <span
              className="mb-3 mt-2 block h-px w-8 bg-secondary/60"
              aria-hidden="true"
            />
            <dl className="divide-y divide-border/70">
              {buildSpecs.map((s) => (
                <div
                  key={s.label}
                  className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/[0.07] text-primary">
                    <s.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-sm font-semibold text-foreground">
                      {s.label}
                    </dt>
                    <dd className="text-[13px] leading-relaxed text-muted-foreground">
                      {s.detail}
                    </dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>

    {/* Sourcing + Service areas */}
    <section className="container mx-auto px-4 pb-8 md:pb-10">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-[0_22px_55px_-44px_rgba(24,46,36,0.5)] sm:p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary ring-1 ring-inset ring-secondary/15">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="font-heading text-xl font-bold text-foreground md:text-2xl">
              Where we source materials
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            Frame wood comes from Karnataka and Kerala mill partners we have
            worked with for years. HR foam is sourced from established Bengaluru
            suppliers with consistent density. Fabrics come from leading Indian
            textile mills (Bharat, Raymond Linen, Welspun) and select imports
            from Turkey and China for premium velvet and leather. We disclose
            every supplier on request.
          </p>
        </div>

        <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-[0_22px_55px_-44px_rgba(24,46,36,0.5)] sm:p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary ring-1 ring-inset ring-secondary/15">
              <MapPin className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="font-heading text-xl font-bold text-foreground md:text-2xl">
              Bengaluru areas we serve
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            We deliver and install free across all BBMP areas - HBR Layout,
            Whitefield, Sarjapur, Hebbal, Electronic City, HSR, Koramangala,
            Indiranagar, Jayanagar, Malleswaram, and 40+ more localities. See
            full{" "}
            <Link to="/sofa-delivery-bangalore-areas" className={TEXT_LINK}>
              Bengaluru delivery coverage
            </Link>
            . We also ship across Karnataka and pan-India through trusted
            transport partners.
          </p>
        </div>
      </div>
    </section>

    {/* HBR Layout showroom */}
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-[hsl(155_35%_13%)] text-primary-foreground">
      <div
        className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-[hsl(36_55%_55%)]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full bg-[hsl(36_55%_55%)]/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container relative mx-auto px-4 py-9 md:py-11">
        <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span
              className="mb-3.5 block h-px w-10 bg-[hsl(36_60%_68%)]"
              aria-hidden="true"
            />
            <h2 className="mb-3 font-heading text-2xl font-bold text-primary-foreground md:text-3xl">
              Our HBR Layout showroom
            </h2>
            <p className="mb-6 max-w-2xl text-sm leading-relaxed text-primary-foreground/80 md:text-[15px]">
              The showroom at{" "}
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-primary-foreground underline decoration-[hsl(36_60%_68%)]/60 underline-offset-4 transition-colors hover:text-[hsl(36_62%_74%)]"
              >
                <strong>{ADDRESS_FULL}</strong>
              </a>{" "}
              displays 30+ live sofa models, 300+ fabric swatches, and the
              active workshop is right behind it. Walk in any day - Monday to
              Saturday {HOURS.monSat.label}, Sunday {HOURS.sunday.label}.{" "}
              <Link
                to="/book-showroom-visit"
                className="font-semibold text-[hsl(36_62%_74%)] underline decoration-[hsl(36_62%_74%)]/50 underline-offset-4 transition-colors hover:text-[hsl(36_60%_82%)]"
              >
                Book a slot
              </Link>{" "}
              if you want our designer free for you.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/book-showroom-visit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground shadow-lg shadow-black/20 transition-all duration-200 hover:bg-secondary/90 active:scale-[0.98]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                Book a slot
              </Link>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/[0.06] px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary-foreground/10 active:scale-[0.98]"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Get directions
              </a>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-primary/40 shadow-2xl shadow-black/30 sm:aspect-[16/9] lg:aspect-[5/4]">
              <OptimizedImage
                src="/hero/hero-curved-sectional.jpg"
                alt="Curved sectional sofa on display at the HomSofaDecor showroom in HBR Layout, Bengaluru"
                className="h-full w-full object-cover object-[50%_72%]"
              />
            </div>
            <div className="absolute bottom-4 left-4 rounded-full bg-background/95 px-4 py-2 text-xs font-semibold text-foreground shadow-lg backdrop-blur-sm">
              30+ live models · 300+ fabric swatches
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Meet the founder */}
    <section className="container mx-auto px-4 pt-8 md:pt-10">
      <div className="grid overflow-hidden rounded-3xl border border-border/70 bg-card shadow-[0_28px_70px_-48px_rgba(24,46,36,0.55)] md:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)]">
        <div className="relative flex flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-primary to-[hsl(155_35%_13%)] px-6 py-8 text-center text-primary-foreground md:py-10">
          <div
            className="pointer-events-none absolute -top-14 -right-10 h-44 w-44 rounded-full bg-[hsl(36_55%_55%)]/20 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[hsl(36_60%_68%)]/40 bg-primary-foreground/[0.07] font-heading text-3xl font-bold text-[hsl(36_62%_74%)]">
            SK
          </div>
          <div className="relative">
            <p className="font-heading text-xl font-semibold text-primary-foreground">
              Shoaib Khan
            </p>
            <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(36_60%_72%)]">
              Founder · Homsofadecor
            </p>
          </div>
        </div>
        <div className="flex flex-col justify-center px-6 py-7 sm:px-8 md:py-9">
          <h2 className="mb-3 font-heading text-2xl font-bold text-foreground md:text-3xl">
            Meet the founder
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            <strong className="font-semibold text-foreground">
              Shoaib Khan
            </strong>{" "}
            founded Homsofadecor to bring transparent, craftsperson-direct
            sofa-making to Bengaluru homes. With a hands-on background in
            upholstery and custom furniture, he leads the design and quality
            team personally.
          </p>
          <Link
            to="/shoaib-khan-founder"
            className="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-secondary"
          >
            Read more about Shoaib
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>

    <div className="container mx-auto px-4 pb-2">
      <div>
        <CTAStrip variant="end" />
      </div>
    </div>
  </>
);

export default AboutHomsofadecor;
