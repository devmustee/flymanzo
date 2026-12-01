import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { CurrencyProvider } from "@/components/CurrencyProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PwaProvider } from "@/components/PwaProvider";
import { MANZO_CONTACT } from "@/lib/manzo-data";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Single brand colour: the site has no dark theme, so a dark browser chrome would clash.
  themeColor: "#1A73E8",
};

export const metadata: Metadata = {
  metadataBase: new URL(MANZO_CONTACT.domain),
  title: {
    default: "Fly Manzo | International & Domestic Flight Booking Platform",
    template: "%s | Fly Manzo",
  },
  description:
    "Let's take you round the world. Search, compare, and book local and international flights, group charters, visa guidance, and travel support with Manzo Travels & Tours Limited.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Fly Manzo",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: MANZO_CONTACT.domain,
    siteName: "Fly Manzo",
    title: "Fly Manzo | Travel Without Limits",
    description:
      "Search and book domestic and international flights with IATA-certified Manzo Travels & Tours.",
    images: [
      {
        url: "/ManzoNavLogo.png",
        width: 256,
        height: 53,
        alt: "Fly Manzo Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fly Manzo | Travel Without Limits",
    description:
      "Search and book domestic and international flights with Manzo Travels & Tours.",
    images: ["/ManzoNavLogo.png"],
  },
  alternates: {
    canonical: MANZO_CONTACT.domain,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <CurrencyProvider>
          <Header />
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          <MobileBottomNav />
          <PwaProvider />
        </CurrencyProvider>

        {/* Google Ads / Google Tag (preserved from original site). The 168 KB library waits for the
            browser to go idle after load; the queue below records the page view in the meantime. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${MANZO_CONTACT.googleAdsId}`}
          strategy="lazyOnload"
        />
        <Script id="google-ads-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${MANZO_CONTACT.googleAdsId}');
          `}
        </Script>

        {/* Google Translate (preserved from original site) now loads on demand in CurrencyProvider. */}
      </body>
    </html>
  );
}
