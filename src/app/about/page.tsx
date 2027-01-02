import type { Metadata } from 'next';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import CurvedDivider from '@/components/CurvedDivider';
import TescaGroupSection from '@/components/TescaGroupSection';
import WhatsAppIcon from '@/components/WhatsAppIcon';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE, buildWhatsAppUrl } from '@/data/site';

export const metadata: Metadata = {
  title: 'About Us | TESCA Tourism — Surat Since 2005',
  description:
    'Meet TESCA Tourism, the travel wing of the TESCA Group in Surat, Gujarat — built on 20+ years of trusted visa help, study abroad, and family holiday planning.',
  keywords: [
    'About TESCA Tourism',
    'TESCA Group Surat',
    'trusted travel agency Surat',
    'Mota Varachha travel agent',
    'Sarthana Jakatnaka travel agency',
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${getSiteUrl()}/about`,
    title: 'About Us | TESCA Tourism — Surat Since 2005',
    description:
      '20+ years of trust from the TESCA Group in Surat, now planning custom India and international holidays.',
    images: [{ url: '/images/family-experience.jpg', width: 800, height: 600, alt: 'About TESCA Tourism' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About TESCA Tourism — Surat Since 2005',
    description: 'Backed by 20+ years of visa help and global guidance in Surat, Gujarat.',
    images: ['/images/family-experience.jpg'],
  },
};

export default function AboutPage() {
  const headWa = buildWhatsAppUrl(
    `Hi ${SITE.tourismHead.name}, I'd like help planning a holiday with TESCA Tourism.`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd([
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'About', path: '/about' },
            ]),
            {
              '@context': 'https://schema.org',
              '@type': 'AboutPage',
              name: 'About TESCA Tourism',
              url: `${getSiteUrl()}/about`,
              about: { '@id': `${getSiteUrl()}/#organization` },
            },
          ]),
        }}
      />
      <section className="pt-32 pb-16 bg-teal-950 text-white">
        <div className="container-ed grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="eyebrow-dark">TESCA Group • Since 2005</span>
            <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06] text-white">
              Twenty years of trust, now planning <em className="italic text-amber-400">every holiday.</em>
            </h1>
            <p className="text-base leading-relaxed text-white/85">
              Started in Surat in 2005, TESCA began by helping thousands of families with study abroad and visa approvals. When families asked us to plan their holidays with the same care and honesty, we started <strong className="text-white">TESCA Tourism</strong>.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-white/75">
              Today, we plan easy mountain trips to Shimla, Manali, and Kashmir plus smooth world tours to Thailand, Dubai, Singapore, China, and Bali.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-[2rem] border border-white/15 shadow-2xl">
              <img
                src="/images/family-experience.jpg"
                alt="Family enjoying morning tea in the Himalayas"
                width={800}
                height={600}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="wave" />
      </div>

      {/* Leadership / Tourism Head */}
      <section className="pt-14 pb-4 bg-canvas">
        <div className="container-ed">
          <div className="mx-auto max-w-4xl rounded-[2rem] border border-teal-950/10 bg-white p-6 sm:p-10 shadow-card">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-teal-950 font-editorial text-3xl sm:text-4xl font-medium text-white shadow-md">
                {SITE.tourismHead.initials}
              </div>

              <div className="flex-1 space-y-3">
                <div className="space-y-1">
                  <span className="inline-flex items-center rounded-full border border-amber-500/25 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">
                    {SITE.tourismHead.role}
                  </span>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950 leading-tight">
                    {SITE.tourismHead.name}
                  </h2>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-ink-soft">
                  {SITE.tourismHead.summary}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <a
                    href={headWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp !min-h-[42px] !px-4 !py-2 !text-xs sm:!text-sm"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    WhatsApp
                  </a>
                  <a
                    href={`tel:+91${SITE.phoneRaw}`}
                    className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs sm:!text-sm"
                  >
                    <Phone className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                    {SITE.phoneDisplay}
                  </a>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs sm:!text-sm"
                  >
                    <Mail className="h-4 w-4 text-amber-600 shrink-0" aria-hidden="true" />
                    {SITE.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TescaGroupSection />

      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="arch" />
      </div>

      <section className="py-16 lg:py-20 bg-canvas-soft">
        <div className="container-ed space-y-10">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
            Visit our Surat offices
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {SITE.branches.map((b) => (
              <div
                key={b.name}
                className="flex flex-col justify-between gap-4 rounded-3xl border border-teal-950/10 bg-white p-8 shadow-card"
              >
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-teal-950">{b.name}</h3>
                  <p className="text-sm text-ink-soft leading-relaxed">{b.address}</p>
                  <p className="text-xs font-semibold text-amber-700 pt-1">{b.hours}</p>
                </div>
                <a
                  href={b.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-dark !min-h-[42px] !px-4 !py-2 !text-xs w-fit active:scale-[0.97]"
                >
                  <MapPin className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                  Open in Google Maps
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
