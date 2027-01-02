import type { Metadata, Viewport } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import PublicChrome from '@/components/PublicChrome';
import RevealObserver from '@/components/RevealObserver';
import { PhotoMorphProvider } from '@/components/PhotoMorphProvider';
import { NavigationLoaderProvider } from '@/components/NavigationLoader';
import { ToastProvider } from '@/components/Toaster';
import { SITE } from '@/data/site';
import '@/styles/flex-carousel.css';
import '@/styles/masonry.css';
import '@/styles/fold-send.css';
import '@/styles/staggered-menu.css';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE.domain;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — India & World Tour Packages | Surat`,
    template: `%s`,
  },
  description:
    'TESCA Tourism plans easy holidays across Shimla, Manali, Kashmir, Thailand, Dubai, Singapore, China & Bali. Backed by TESCA’s 20+ years of visa help in Surat.',
  icons: {
    icon: '/images/tesca-tourism-logo.png',
  },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name} — India & World Tour Packages | Surat`,
    description:
      'Easy family trips, honeymoons & group tours across India, Thailand, Dubai, Singapore, China & Bali.',
    images: ['/images/hero-banner.jpg'],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/hero-banner.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#042022',
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  name: SITE.name,
  url: SITE.domain,
  email: SITE.email,
  telephone: '+91-9924960609',
  logo: `${SITE.domain}/images/tesca-tourism-logo.png`,
  image: `${SITE.domain}/images/hero-banner.jpg`,
  description:
    'TESCA Tourism plans easy India and world holidays backed by 20+ years of visa help in Surat.',
  foundingDate: String(SITE.foundedYear),
  priceRange: '₹₹',
  areaServed: [
    { '@type': 'City', name: 'Surat' },
    { '@type': 'State', name: 'Gujarat' },
    { '@type': 'Country', name: 'India' },
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '110, 111, 112, Royal Arcade, Sarthana Jakatnaka',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395006',
    addressCountry: 'IN',
  },
  sameAs: SITE.social.map((s) => s.href),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${plusJakarta.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600,700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="bg-canvas text-ink antialiased selection:bg-teal-600 selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-teal-700 focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>

        <ToastProvider>
          <NavigationLoaderProvider>
            <PhotoMorphProvider>
              <PublicChrome>
                <Navbar />
              </PublicChrome>

              <main id="main-content">{children}</main>

              <PublicChrome>
                <Footer />
                <WhatsAppFloat />
              </PublicChrome>
              <RevealObserver />
            </PhotoMorphProvider>
          </NavigationLoaderProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
