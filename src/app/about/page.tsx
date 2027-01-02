import type { Metadata } from 'next';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import CurvedDivider from '@/components/CurvedDivider';
import ProtectedImage from '@/components/ProtectedImage';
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
            <p className="text-sm leading-relaxed text-white/80 pt-1">
              Founded by <strong className="text-white">{SITE.founder.name}</strong>, who also offers counseling and consultation — learn more at{' '}
              <a
                href={SITE.founder.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-300 underline decoration-amber-300/50 underline-offset-4 hover:text-white transition-colors"
              >
                {SITE.founder.websiteLabel}
              </a>
              .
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

      {/* Leadership / Tourism Head — Clean Editorial Feature Card */}
      <section className="pt-14 pb-10 bg-canvas">
        <div className="container-ed">
          <div
            className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-teal-950/10 p-6 sm:p-10 lg:p-14 shadow-[0_24px_60px_-28px_rgba(4,32,34,0.18)]"
            style={{
              backgroundColor: '#f8f6f1',
              backgroundImage:
                'linear-gradient(to right, rgba(6, 119, 121, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 119, 121, 0.045) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Subtle concentric orbital arcs behind portrait (ETHOS-inspired, restrained) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 800 600"
              fill="none"
              className="pointer-events-none absolute -left-24 -bottom-24 w-[560px] sm:w-[680px] h-auto"
            >
              <circle cx="220" cy="400" r="190" fill="#067779" fillOpacity="0.09" />
              <circle cx="220" cy="400" r="240" stroke="#067779" strokeOpacity="0.20" strokeWidth="1.25" />
              <circle cx="220" cy="400" r="295" stroke="#d96f00" strokeOpacity="0.18" strokeWidth="1" />
              <circle cx="220" cy="400" r="350" stroke="#042022" strokeOpacity="0.08" strokeWidth="1" />
            </svg>

            <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
              {/* LEFT: 100% Uncropped 4:5 Portrait in a Crisp Straight Frame (right-click/drag/copy protected) */}
              <div className="lg:col-span-5 flex justify-center">
                <figure className="w-full max-w-[390px] sm:max-w-[430px] rounded-2xl border border-teal-950/10 bg-white p-2.5 sm:p-3 shadow-[0_20px_50px_-22px_rgba(4,32,34,0.28)]">
                  <ProtectedImage
                    src="/images/kishan-mandanka.jpg?v=4"
                    alt={`${SITE.tourismHead.name}, ${SITE.tourismHead.role} at TESCA Tourism, overlooking Ain Dubai at sunset`}
                    width={960}
                    height={1200}
                    className="block h-auto w-full rounded-xl"
                  />
                </figure>
              </div>

              {/* RIGHT: Crisp, Aligned Editorial Profile */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">
                      {SITE.tourismHead.role}
                    </span>
                    <span className="text-xs font-semibold text-ink-muted">
                      Surat, Gujarat • Est. {SITE.foundedYear}
                    </span>
                  </div>

                  <h2 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-teal-950 leading-[1.06]">
                    Kishan <span className="text-teal-700">Mandanka</span>
                  </h2>

                  <div className="h-0.5 w-14 rounded-full bg-amber-500" aria-hidden="true" />
                </div>

                <div className="space-y-3 text-sm sm:text-[15px] leading-relaxed text-ink-soft">
                  <p>{SITE.tourismHead.summary}</p>
                  <p>
                    From <strong className="font-semibold text-teal-950">Shimla, Manali &amp; Kashmir</strong> family drives to{' '}
                    <strong className="font-semibold text-teal-950">Dubai, Singapore, Thailand, China &amp; Bali</strong>{' '}
                    tours — every trip is planned with clean hotels, honest ₹ pricing, veg &amp; Jain meal care, and in-house visa guidance.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 border-y border-teal-950/10 py-4 text-sm font-medium text-teal-950/90">
                  <p className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                    India &amp; World Holidays
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" aria-hidden="true" />
                    Hotel &amp; Villa Selection
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                    Visa-Backed Family Tours
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-teal-600 shrink-0" aria-hidden="true" />
                    24/7 Guest Trip Support
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={headWa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp !min-h-[44px] !px-5 !py-2.5 !text-xs sm:!text-sm"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0" />
                    WhatsApp Kishan
                  </a>
                  <a
                    href={`tel:+91${SITE.phoneRaw}`}
                    className="btn-outline-dark !min-h-[44px] !px-4 !py-2.5 !text-xs sm:!text-sm"
                  >
                    <Phone className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                    {SITE.phoneDisplay}
                  </a>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="btn-outline-dark !min-h-[44px] !px-4 !py-2.5 !text-xs sm:!text-sm"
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

      {/* Founder Spotlight Band */}
      <section className="py-6 bg-canvas">
        <div className="container-ed">
          <div className="mx-auto max-w-6xl rounded-[2rem] border border-amber-500/25 bg-amber-50/40 p-6 sm:p-8 lg:p-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between shadow-card">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">
                {SITE.founder.role} • Counseling &amp; Consultation
              </span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950">
                Want to know more about our founder, <span className="text-teal-700">{SITE.founder.name}</span>?
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed text-ink-soft">
                {SITE.founder.summary} Visit his personal website to explore his counseling sessions, consultation work, and story.
              </p>
            </div>
            <a
              href={SITE.founder.website}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary !min-h-[46px] !px-6 !py-2.5 shrink-0 w-fit inline-flex items-center gap-2"
            >
              Visit {SITE.founder.websiteLabel}
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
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
