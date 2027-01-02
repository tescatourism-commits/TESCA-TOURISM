import type { Metadata } from 'next';
import { ArrowUpRight, MapPin } from 'lucide-react';
import CurvedDivider from '@/components/CurvedDivider';
import TripInquiryForm from '@/components/TripInquiryForm';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE, buildWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Contact & Trip Planner | TESCA Tourism Surat',
  description: `Contact TESCA Tourism at ${SITE.phoneDisplay} or ${SITE.email} for Shimla, Manali, Kashmir, Thailand, Dubai, Singapore, China & Bali tour packages from Surat, Gujarat.`,
  keywords: [
    'contact TESCA Tourism',
    'TESCA Tourism Surat phone number',
    'custom trip planner Surat',
    'travel desk WhatsApp Gujarat',
  ],
  alternates: { canonical: '/contact' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${getSiteUrl()}/contact`,
    title: 'Contact & Trip Planner | TESCA Tourism',
    description: `Call or WhatsApp ${SITE.phoneDisplay} for a custom India or world holiday quote from our Surat offices.`,
    images: [{ url: '/images/hero-banner.jpg', width: 1920, height: 1080, alt: 'Contact TESCA Tourism' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact & Trip Planner | TESCA Tourism',
    description: `Reach our Surat travel desk on ${SITE.phoneDisplay} for fast custom quotes.`,
    images: ['/images/hero-banner.jpg'],
  },
};

export default function ContactPage() {
  const directWa = buildWhatsAppUrl(
    'Hi TESCA Tourism, I want to talk with someone about planning a trip.'
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd([
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Contact', path: '/contact' },
            ]),
            {
              '@context': 'https://schema.org',
              '@type': 'ContactPage',
              name: 'Contact TESCA Tourism',
              url: `${getSiteUrl()}/contact`,
              mainEntity: { '@id': `${getSiteUrl()}/#organization` },
            },
          ]),
        }}
      />
      <section className="pt-32 pb-14 bg-teal-950 text-white">
        <div className="container-ed space-y-4">
          <span className="eyebrow-dark">Talk to Us</span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06] text-white max-w-3xl">
            Let’s plan your next <em className="italic text-amber-400">holiday.</em>
          </h1>
          <p className="max-w-2xl text-base text-white/80 leading-relaxed">
            Share your dates, people count, and places you want to see. A real person from our Surat office will reply fast.
          </p>
        </div>
      </section>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      <section className="py-12 lg:py-16 bg-canvas">
        <div className="container-ed grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <a
                href={`tel:+91${SITE.phoneRaw}`}
                className="block rounded-2xl border border-teal-950/10 bg-white p-5 shadow-card transition hover:border-teal-600"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700">
                  Phone &amp; WhatsApp
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-teal-950">
                  {SITE.phoneDisplay}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">Mon – Sat, 10:00 AM – 7:00 PM IST</p>
              </a>

              <a
                href={`mailto:${SITE.email}`}
                className="block rounded-2xl border border-teal-950/10 bg-white p-5 shadow-card transition hover:border-teal-600"
              >
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">
                  Email
                </p>
                <p className="mt-1 font-display text-xl font-bold text-teal-950 break-all">
                  {SITE.email}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  For office trips, group quotes &amp; documents
                </p>
              </a>

              <a href={directWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">
                Chat on WhatsApp
              </a>
            </div>

            <div className="space-y-4 border-t border-teal-950/10 pt-6">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-ink-muted">
                Surat Offices
              </h2>
              {SITE.branches.map((branch) => (
                <div
                  key={branch.name}
                  className="rounded-2xl border border-teal-950/10 bg-white p-4 shadow-card space-y-2 text-sm"
                >
                  <p className="font-bold text-teal-950">{branch.name}</p>
                  <p className="text-ink-soft leading-relaxed">{branch.address}</p>
                  <p className="text-xs font-semibold text-amber-700">{branch.hours}</p>
                  <a
                    href={branch.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-bold text-teal-700 hover:text-amber-600 transition-colors"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Open in Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <TripInquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
