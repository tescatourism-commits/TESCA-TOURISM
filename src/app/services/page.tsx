import type { Metadata } from 'next';
import Link from 'next/link';
import CurvedDivider from '@/components/CurvedDivider';
import TripKitExploded from '@/components/TripKitExploded';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE, buildWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'Visa & Travel Help in Surat | TESCA Tourism',
  description:
    'In-house China, Singapore, Dubai & Thailand visa assistance plus flights, hotels, insurance, honeymoons, and group trips from TESCA Tourism in Surat, Gujarat.',
  keywords: [
    'China visa Surat',
    'Singapore e-Visa Gujarat',
    'Dubai tourist visa Surat',
    'Thailand travel guide India',
    'visa consultancy Surat',
    'custom travel planning Gujarat',
  ],
  alternates: { canonical: '/services' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${getSiteUrl()}/services`,
    title: 'Visa & Travel Help | TESCA Tourism',
    description:
      'In-house China sticker visa, Singapore e-Visa, Dubai tourist visa, flights, hotels, and insurance from Surat.',
    images: [{ url: '/images/travel-concierge.jpg', width: 1200, height: 800, alt: 'TESCA Tourism Visa & Travel Help' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Visa & Travel Help | TESCA Tourism',
    description:
      'China, Singapore, Dubai & Thailand visa assistance backed by 20+ years of TESCA expertise.',
    images: ['/images/travel-concierge.jpg'],
  },
};

const VISA_ROUTES = [
  {
    country: 'China',
    type: 'Tourist / Business Sticker Visa',
    leadTime: '10–18 Working Days',
    summary:
      'Complete form checks, hotel and train bookings, invite letter review, and appointment help — done by our experienced visa team.',
    docs: [
      'Original Passport (6+ months valid)',
      'Photo & bank statement',
      'Trip plan, hotel & flight booking',
    ],
  },
  {
    country: 'Singapore',
    type: 'Online e-Visa Filing',
    leadTime: '4–7 Working Days',
    summary:
      'Quick digital filing, Form 14A check, cover letter help, and live status updates so families avoid last-minute stress.',
    docs: [
      'Passport scan & white-bg photo',
      'Return flight & hotel booking',
      'Bank balance or job proof',
    ],
  },
  {
    country: 'Dubai (UAE)',
    type: '30-Day & 60-Day Tourist e-Visa',
    leadTime: '3–5 Working Days',
    summary:
      'Fast online approval for couples, solo travelers, and joint families — plus multi-entry help for cruises or Abu Dhabi trips.',
    docs: [
      'Clear passport front/back scan',
      'Recent passport-size photo',
      'Travel dates & hotel name',
    ],
  },
  {
    country: 'Thailand',
    type: 'Entry Guide & Packing Checklist',
    leadTime: 'Same-Day Help',
    summary:
      'Latest entry rules for Indian passports, return-ticket and hotel checks, currency tips, and insurance setup.',
    docs: [
      'Passport (6+ months valid)',
      'Return ticket & hotel voucher',
      'Travel money & insurance',
    ],
  },
];

const EXTRA_SERVICES = [
  {
    title: 'Flights & Trains',
    desc: 'Best fare search from Surat, Ahmedabad, Mumbai & Delhi, plus group bookings for families and offices.',
  },
  {
    title: 'Clean Hotels & Villas',
    desc: '3★ to 5★ stays picked for safe areas, clean rooms, and veg or Jain breakfast options.',
  },
  {
    title: 'Insurance & Currency',
    desc: 'Simple medical/baggage travel insurance and practical tips on carrying forex abroad.',
  },
  {
    title: 'Honeymoon Trips',
    desc: 'Private pool villas, relaxed mornings, and nice room surprises planned around couples.',
  },
  {
    title: 'Office & Dealer Trips',
    desc: 'Easy group tours to Thailand, Dubai, Singapore, Shimla & Manali with GST billing.',
  },
  {
    title: '24/7 WhatsApp Help',
    desc: 'Direct help at +91 99249 60609 for pickups, changes, or any question while you travel.',
  },
];

export default function ServicesPage() {
  const visaWa = buildWhatsAppUrl(
    'Hi TESCA Tourism, I need visa help and trip planning for my upcoming holiday.'
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd([
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Visa & Help', path: '/services' },
            ]),
            {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: 'In-House Visa Assistance & Custom Travel Planning',
              provider: {
                '@type': 'TravelAgency',
                name: SITE.name,
                url: getSiteUrl(),
                telephone: '+91-9924960609',
              },
              areaServed: { '@type': 'State', name: 'Gujarat' },
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'Visa & Travel Services',
                itemListElement: VISA_ROUTES.map((v) => ({
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: `${v.country} — ${v.type}`,
                    description: v.summary,
                  },
                })),
              },
            },
          ]),
        }}
      />
      <section className="low-key-stage pt-32 pb-16 text-white">
        <div className="container-ed grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="eyebrow-dark">In-House Visa Team</span>
            <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.05]">
              Visa paperwork <em className="italic text-amber-400">sorted</em> before you pack.
            </h1>
            <p className="max-w-2xl text-base text-white/80 leading-relaxed">
              Most travel agencies send visas to outside agents. We sit right next to <strong className="text-white">TESCA Visa Consultancy</strong> — putting 20+ years of visa experience behind every world trip.
            </p>
            <div className="pt-1">
              <a href={visaWa} target="_blank" rel="noopener noreferrer" className="btn-amber">
                Ask About Visas →
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <TripKitExploded tone="dark" />
          </div>
        </div>
      </section>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      <section className="py-16 lg:py-20 bg-canvas">
        <div className="container-ed space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="eyebrow">Main Visa Routes</span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-teal-950">
              Visas we handle every day.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {VISA_ROUTES.map((v) => (
              <article
                key={v.country}
                className="rounded-[1.75rem] border border-teal-950/10 bg-white p-7 sm:p-8 shadow-card flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-3xl font-medium text-teal-950">{v.country}</h3>
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-700 border border-teal-600/15">
                      {v.leadTime}
                    </span>
                  </div>
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">
                    {v.type}
                  </p>
                  <p className="text-sm leading-relaxed text-ink-soft">{v.summary}</p>
                  <ul className="space-y-2 border-t border-teal-950/8 pt-4 text-xs text-ink-soft">
                    {v.docs.map((d) => (
                      <li key={d} className="flex items-start gap-2">
                        <span className="font-bold text-teal-600 shrink-0">✓</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="wave" />
      </div>

      <section className="py-16 lg:py-20 bg-canvas-soft">
        <div className="container-ed space-y-12">
          <div className="max-w-2xl space-y-3">
            <span className="eyebrow">Full Travel Help</span>
            <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-teal-950">
              Everything arranged under one roof.
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {EXTRA_SERVICES.map((svc, idx) => (
              <article
                key={svc.title}
                className="rounded-3xl border border-teal-950/10 bg-white p-7 shadow-card space-y-3"
              >
                <span className="font-editorial text-3xl text-amber-500/70">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-lg font-bold text-teal-950">{svc.title}</h3>
                <p className="text-sm leading-relaxed text-ink-soft">{svc.desc}</p>
              </article>
            ))}
          </div>

          <div className="text-center pt-6">
            <p className="text-sm text-ink-soft mb-4">
              Questions about visas or urgent trips? Call <strong>{SITE.phoneDisplay}</strong> or email <strong>{SITE.email}</strong>.
            </p>
            <Link href="/contact" className="btn-primary">
              Talk to Our Team →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
