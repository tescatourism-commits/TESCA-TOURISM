import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CurvedDivider from '@/components/CurvedDivider';
import ItineraryAccordion from '@/components/ItineraryAccordion';
import { DestinationHeroPhoto, MorphLink } from '@/components/PhotoMorphProvider';
import { ScrollCameraStage } from '@/components/ScrollCameraHero';
import { getAllDestinations, getDestinationRecord } from '@/lib/content-store';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';
import { SITE, buildWhatsAppUrl } from '@/data/site';

export const revalidate = 60;

export async function generateStaticParams() {
  const list = await getAllDestinations();
  return list.map((dest) => ({ slug: dest.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = await getDestinationRecord(slug);
  if (!dest) {
    return { title: 'Destination Not Found | TESCA Tourism' };
  }
  const base = getSiteUrl();
  const canonicalUrl = `${base}/destinations/${dest.slug}`;
  return {
    title: `${dest.name} Tour Package (${dest.duration}) | TESCA Tourism`,
    description: `${dest.tagline} Starting from ${dest.priceFrom} per person. ${dest.visaStatus}. Custom quotes from TESCA Tourism, Surat, Gujarat.`,
    keywords: [
      `${dest.name} tour package`,
      `${dest.name} tour package from Surat`,
      `${dest.name} itinerary ${dest.duration}`,
      `${dest.country} holiday package`,
      'TESCA Tourism',
    ],
    alternates: { canonical: `/destinations/${dest.slug}` },
    openGraph: {
      type: 'article',
      locale: 'en_IN',
      url: canonicalUrl,
      title: `${dest.name} Tour Package (${dest.duration}) | TESCA Tourism`,
      description: `${dest.tagline} Starting from ${dest.priceFrom} per person. ${dest.visaStatus}.`,
      images: [{ url: dest.image, width: 1600, height: 1000, alt: dest.imageAlt }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${dest.name} Tour Package (${dest.duration}) | TESCA Tourism`,
      description: `${dest.tagline} From ${dest.priceFrom} per person.`,
      images: [dest.image],
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dest = await getDestinationRecord(slug);
  if (!dest) notFound();

  const all = await getAllDestinations();
  const related = all.filter((d) => d.slug !== dest.slug).slice(0, 3);
  const quoteWa = buildWhatsAppUrl(
    `Hi TESCA Tourism, please share the full quote and hotel options for ${dest.name} (${dest.duration}) starting ${dest.priceFrom}.`
  );
  const numericPrice = dest.priceFrom.replace(/[^\d.]/g, '');
  const base = getSiteUrl();
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Destinations', path: '/destinations' },
    { name: dest.name, path: `/destinations/${dest.slug}` },
  ]);
  const tripJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: `${dest.name} Tour Package (${dest.duration})`,
    description: dest.editorialIntro,
    url: `${base}/destinations/${dest.slug}`,
    image: dest.image.startsWith('http') ? dest.image : `${base}${dest.image}`,
    touristType: dest.idealFor,
    provider: {
      '@type': 'TravelAgency',
      name: SITE.name,
      url: base,
      telephone: '+91-9924960609',
    },
    ...(numericPrice
      ? {
          offers: {
            '@type': 'Offer',
            price: numericPrice,
            priceCurrency: 'INR',
            availability: 'https://schema.org/InStock',
            url: `${base}/destinations/${dest.slug}`,
          },
        }
      : {}),
    itinerary: {
      '@type': 'ItemList',
      itemListElement: dest.itinerary.map((step, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${step.day}: ${step.title}`,
        ...(step.summary.trim() ? { description: step.summary.trim() } : {}),
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd([breadcrumbJsonLd, tripJsonLd]) }}
      />
      <ScrollCameraStage
        lighting="low-key"
        className="min-h-[70vh] flex flex-col justify-end pt-32 pb-20"
        media={
          <DestinationHeroPhoto
            slug={dest.slug}
            src={dest.image}
            alt={dest.imageAlt}
            className="h-full w-full object-cover"
          />
        }
      >
        <div className="container-ed space-y-5">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white/75">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/destinations" className="hover:text-white transition-colors">
              Destinations
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-amber-300">{dest.name}</span>
          </nav>

          <h1 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-medium leading-[1.02]">
            {dest.name}
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-white/85 leading-relaxed">
            {dest.tagline}
          </p>
          <p className="text-xs sm:text-sm font-semibold text-amber-300">
            {dest.duration} • {dest.visaStatus}
          </p>
        </div>
      </ScrollCameraStage>

      <div className="bg-teal-950 -mt-12 sm:-mt-16 relative z-20">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-12">
              <div className="space-y-4">
                <span className="eyebrow">{dest.eyebrow}</span>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
                  About This Trip
                </h2>
                <p className="text-base leading-relaxed text-ink-soft">{dest.editorialIntro}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {dest.idealFor.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-teal-950/12 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-900"
                    >
                      Good for: {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-teal-950/10 bg-canvas-soft p-6 sm:p-8 space-y-4">
                <h2 className="font-display text-xl font-bold text-teal-950">Top Highlights</h2>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {dest.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-ink-soft leading-relaxed">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-5">
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
                  Day-by-Day Plan
                </h2>
                <ItineraryAccordion steps={dest.itinerary} />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-emerald-600/20 bg-emerald-50/50 p-6 sm:p-7 space-y-4">
                  <h3 className="font-display text-lg font-bold text-emerald-900">Included</h3>
                  <ul className="space-y-2.5 text-sm text-ink-soft">
                    {dest.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2.5">
                        <span className="font-bold text-emerald-700 shrink-0">✓</span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-3xl border border-teal-950/10 bg-white p-6 sm:p-7 space-y-4">
                  <h3 className="font-display text-lg font-bold text-teal-950">Not Included</h3>
                  <ul className="space-y-2.5 text-sm text-ink-soft">
                    {dest.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2.5">
                        <span className="font-bold text-ink-muted shrink-0">—</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="rounded-[2rem] border border-teal-950/10 bg-white p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(4,32,34,0.18)] space-y-6">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted">
                    Starting Price
                  </span>
                  <p className="mt-1 font-display text-4xl font-bold text-teal-950">
                    {dest.priceFrom}
                    <span className="text-sm font-medium text-ink-muted"> / person</span>
                  </p>
                  <p className="mt-1.5 text-xs text-ink-muted">{dest.priceNote}</p>
                </div>

                <dl className="divide-y divide-teal-950/8 border-y border-teal-950/8 text-sm">
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ink-muted">Duration</dt>
                    <dd className="font-semibold text-teal-950 text-right">{dest.duration}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ink-muted">Best Time</dt>
                    <dd className="font-semibold text-teal-950 text-right">{dest.bestSeason}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-3">
                    <dt className="text-ink-muted">Visa Help</dt>
                    <dd className="font-semibold text-teal-700 text-right">{dest.visaStatus}</dd>
                  </div>
                </dl>

                <div className="space-y-3">
                  <a href={quoteWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full">
                    Get WhatsApp Quote
                  </a>
                  <Link
                    href={`/contact?destination=${encodeURIComponent(dest.name)}`}
                    className="btn-primary w-full"
                  >
                    Customize This Trip
                  </Link>
                  <a href={`tel:+91${SITE.phoneRaw}`} className="btn-outline-dark w-full">
                    Call {SITE.phoneDisplay}
                  </a>
                </div>

                <p className="text-center text-xs text-ink-muted leading-relaxed">
                  We can adjust hotels, flights, Jain meals &amp; extra nights to match your dates.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="wave" />
      </div>

      <section className="py-16 lg:py-20 bg-canvas-soft">
        <div className="container-ed space-y-8">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-teal-950">
              More popular trips
            </h2>
            <Link
              href="/destinations"
              className="text-sm font-bold text-teal-700 hover:text-amber-600 transition-colors"
            >
              See All →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((r) => (
              <MorphLink
                key={r.slug}
                href={`/destinations/${r.slug}`}
                morphSrc={r.image}
                morphAlt={r.imageAlt}
                className="group overflow-hidden rounded-3xl border border-teal-950/10 bg-white shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-card-hover active:scale-[0.99]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-teal-950/10">
                  <img
                    data-morph-source
                    src={r.image}
                    alt={r.imageAlt}
                    width={600}
                    height={450}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">
                      {r.duration}
                    </p>
                    <h3 className="font-editorial text-2xl font-medium text-teal-950">{r.name}</h3>
                  </div>
                  <span className="font-display text-lg font-bold text-amber-600">{r.priceFrom}</span>
                </div>
              </MorphLink>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
