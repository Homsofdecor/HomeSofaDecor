import type { Metadata } from "next";
import Script from "next/script";
import Providers from "./providers";
import "@/styles.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://homsofadecor.com"),
  title: "HOMSOFADECOR | Custom Sofa Manufacturers in Bengaluru",
  description: "Custom sofas, furniture manufacturing, upholstery and wood polishing in Bengaluru.",
  authors: [{ name: "HOMSOFADECOR" }],
  icons: { icon: "/favicon.png", apple: "/icons/icon-192.png" },
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", siteName: "HOMSOFADECOR", images: ["/og-image.jpg"] },
  twitter: { card: "summary_large_image", site: "@ShoaibK58867369" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        {(process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL) && <link rel="preconnect" href={process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL} />}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" />
        <link
          rel="preload"
          as="image"
          type="image/avif"
          href="/hero/hero-premium-living-1200w.avif"
          imageSrcSet="/hero/hero-premium-living-800w.avif 800w, /hero/hero-premium-living-1200w.avif 1200w, /hero/hero-premium-living-1600w.avif 1600w"
          imageSizes="100vw"
          fetchPriority="high"
        />
      </head>
      <body>
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-TMFD5D9Q" height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
        </noscript>
        <Providers>{children}</Providers>
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-TMFD5D9Q');`}</Script>
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-XXWK1ER0BL" strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-XXWK1ER0BL');gtag('config','AW-18510815919');`}</Script>
        <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1330370715343118');fbq('track','PageView');`}</Script>
      </body>
    </html>
  );
}
