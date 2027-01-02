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
import { getSiteUrl, safeJsonLd } from '@/lib/seo';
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

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE.name} — India & World Tour Packages | Surat`,
    template: `%s`,
  },
  description:
    'TESCA Tourism plans easy holidays across Shimla, Manali, Kashmir, Thailand, Dubai, Singapore, China & Bali. Backed by TESCA’s 20+ years of visa help in Surat, Gujarat.',
  keywords: [
    'TESCA Tourism',
    'travel agency in Surat',
    'tour packages from Surat',
    'Gujarat travel agency',
    'Shimla Manali tour package',
    'Kashmir tour package',
    'Thailand tour package from Surat',
    'Dubai tour package from Surat',
    'Singapore tour package',
    'China tour package and visa',
    'Bali honeymoon package',
    'Jain food tour packages',
    'visa consultancy Surat',
  ],
  authors: [{ name: SITE.name, url: siteUrl }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/images/tesca-tourism-logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: SITE.name,
    title: `${SITE.name} — India & World Tour Packages | Surat`,
    description:
      'Easy family trips, honeymoons & group tours across India, Thailand, Dubai, Singapore, China & Bali from Surat, Gujarat.',
    images: [
      {
        url: '/images/hero-banner.jpg',
        width: 1920,
        height: 1080,
        alt: 'TESCA Tourism — India and World Tour Packages',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE.name} — India & World Tour Packages | Surat`,
    description:
      'Custom India & international holidays with in-house visa help and Jain/veg meals from Surat.',
    images: ['/images/hero-banner.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#042022',
};

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'TravelAgency',
  '@id': `${siteUrl}/#organization`,
  name: SITE.name,
  url: siteUrl,
  email: SITE.email,
  telephone: '+91-9924960609',
  logo: `${siteUrl}/images/tesca-tourism-logo.png`,
  image: `${siteUrl}/images/hero-banner.jpg`,
  description:
    'TESCA Tourism plans easy India and world holidays backed by 20+ years of visa help in Surat, Gujarat.',
  foundingDate: String(SITE.foundedYear),
  priceRange: '₹₹',
  knowsAbout: [
    'Domestic India Tour Packages',
    'International Holiday Packages',
    'China Tourist and Business Visa Assistance',
    'Singapore e-Visa Filing',
    'Dubai UAE Tourist e-Visa',
    'Thailand Tour Packages',
    'Bali Honeymoon Packages',
    'Vegetarian and Jain Food Travel Planning',
  ],
  areaServed: [
    { '@type': 'City', name: 'Surat' },
    { '@type': 'State', name: 'Gujarat' },
    { '@type': 'Country', name: 'India' },
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: '110, 111, 112, Royal Arcade, Opp. Deep Kamal Mall, Sarthana Jakatnaka',
    addressLocality: 'Surat',
    addressRegion: 'Gujarat',
    postalCode: '395006',
    addressCountry: 'IN',
  },
  department: SITE.branches.map((branch, idx) => ({
    '@type': 'TravelAgency',
    name: `${SITE.name} — ${branch.name}`,
    telephone: '+91-9924960609',
    address: {
      '@type': 'PostalAddress',
      streetAddress: branch.address,
      addressLocality: 'Surat',
      addressRegion: 'Gujarat',
      postalCode: idx === 0 ? '395006' : '394101',
      addressCountry: 'IN',
    },
    hasMap: branch.mapUrl,
  })),
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+91-9924960609',
    email: SITE.email,
    contactType: 'customer service',
    areaServed: 'IN',
    availableLanguage: ['English', 'Gujarati', 'Hindi'],
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '10:00',
      closes: '19:00',
    },
  ],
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
          dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }}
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
