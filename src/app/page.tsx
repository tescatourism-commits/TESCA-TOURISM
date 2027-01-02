import Link from 'next/link';
import HeroTripFinder from '@/components/HeroTripFinder';
import HomeDestinationSearch from '@/components/HomeDestinationSearch';
import CurvedDivider from '@/components/CurvedDivider';
import CurvedTextRibbon from '@/components/CurvedTextRibbon';
import DestinationCarouselSection from '@/components/DestinationCarouselSection';
import EditorialItinerary from '@/components/EditorialItinerary';
import HomeFaq from '@/components/HomeFaq';
import TripInquiryForm from '@/components/TripInquiryForm';
import ScrollReveal from '@/components/ScrollReveal';
import { ScrollCameraFrame, ScrollCameraStage } from '@/components/ScrollCameraHero';
import TripKitExploded from '@/components/TripKitExploded';
import TescaGroupSection from '@/components/TescaGroupSection';
import { MorphLink } from '@/components/PhotoMorphProvider';
import { getAllDestinations } from '@/lib/content-store';
import { safeJsonLd } from '@/lib/seo';
import { SITE, TRUST_STATS, TRAVEL_PILLARS, TESTIMONIALS, HOME_FAQS, buildWhatsAppUrl } from '@/data/site';

export const revalidate = 60;

export default async function HomePage() {
  const allDestinations = await getAllDestinations();
  const find = (slug: string) =>
    allDestinations.find((d) => d.slug === slug) ?? allDestinations[0];
  const shimlaManali = find('shimla-manali');
  const shimlaWeekend = find('shimla-weekend');
  const kashmir = find('kashmir');
  const thailand = find('thailand');
  const dubai = find('dubai');
  const singapore = find('singapore');
  const china = find('china');
  const bali = find('bali');

  const itineraryShowcase = [shimlaManali, thailand, dubai, singapore, china].filter(
    (d, i, arr) => d && arr.findIndex((x) => x.slug === d.slug) === i
  );
  const searchDestinations = allDestinations.map((d) => ({
    slug: d.slug,
    name: d.name,
    regionLabel: d.regionLabel,
    country: d.country,
    category: d.category,
    featured: d.featured,
    tagline: d.tagline,
    duration: d.duration,
    priceFrom: d.priceFrom,
    bestSeason: d.bestSeason,
    visaStatus: d.visaStatus,
    idealFor: d.idealFor,
    image: d.image,
    imageAlt: d.imageAlt,
    highlights: d.highlights,
  }));
  const heroWa = buildWhatsAppUrl('Hi TESCA Tourism, I want to plan a family trip with clear pricing, hotels, visas, and veg/Jain food.');
  const pickTripWa = buildWhatsAppUrl('Hi TESCA Tourism, I am not sure which trip fits my budget, travel month, and family. Please suggest options.');
  const visaHelpWa = buildWhatsAppUrl('Hi TESCA Tourism, I need help with tourist visa paperwork for my upcoming trip.');
  const quoteWa = buildWhatsAppUrl('Hi TESCA Tourism, please share a day-by-day plan and final price for my trip.');
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      {/* 1. CLEAN FULL-BLEED HERO WITH SCROLL CAMERA & DIRECTIONAL SCRIM */}
      <ScrollCameraStage
        lighting="hero"
        className="min-h-[100svh] flex flex-col justify-end pt-28 pb-12 sm:pb-16"
        media={
          <img
            src="/images/hero-banner.jpg"
            alt="Golden hour sunrise over snow-capped Himalayan peaks and turquoise river valley"
            width={1920}
            height={1080}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        }
      >
        <div className="container-ed flex flex-col gap-9 lg:gap-11">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-editorial text-[34px] sm:text-[52px] lg:text-[66px] font-medium leading-[1.06] tracking-[-0.025em] text-white drop-shadow-sm">
              Plan a trip with family, but worried about{' '}
              <em className="italic text-amber-400">visas, hotels, and veg/Jain food?</em>
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-white/85">
              We handle visas, clean hotels, veg &amp; Jain meals, and clear ₹ pricing for India, Thailand, Dubai, Singapore, China &amp; Bali.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a href={heroWa} target="_blank" rel="noopener noreferrer" className="btn-amber">
                WhatsApp for a Trip Plan →
              </a>
              <a href="#featured-horizons" className="btn-outline-light">
                See Destinations <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>

          <HeroTripFinder />
        </div>
      </ScrollCameraStage>

      {/* 2. TRUST STATS BAR */}
      <section className="bg-canvas-soft">
        <div className="container-ed py-10 lg:py-12">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 lg:gap-10">
            {TRUST_STATS.map((stat, idx) => (
              <ScrollReveal key={stat.label} delay={idx * 0.06} y={16}>
                <div className="space-y-1.5 border-l-2 border-teal-600/30 pl-5">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700">
                    {stat.label}
                  </dt>
                  <dd className="font-editorial text-4xl sm:text-5xl font-medium text-teal-950 leading-none">
                    {stat.value}
                  </dd>
                  <p className="text-xs text-ink-muted">{stat.detail}</p>
                </div>
              </ScrollReveal>
            ))}
          </dl>
        </div>
      </section>

      {/* Curved transition from Soft Teal stats band to Bone White */}
      <div className="bg-canvas-soft">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      {/* 2B. LIVE DESTINATION SEARCH (exact + typo + related fallback) */}
      <HomeDestinationSearch destinations={searchDestinations} />

      {/* 3. CURVED TEXT RIBBON + INLINE PHOTO HEADLINE */}
      <section className="bg-canvas py-12 lg:py-20 overflow-hidden">
        <CurvedTextRibbon tone="light" />

        <div className="container-ed pt-10 lg:pt-14">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <ScrollReveal className="lg:col-span-6 space-y-6">
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.1] text-teal-950">
                Every trip{' '}
                <span className="inline-flex align-middle mx-1 h-11 w-20 sm:h-12 sm:w-24 overflow-hidden rounded-full border-2 border-white shadow-md">
                  <img
                    src="/images/kashmir.jpg"
                    alt="Dal Lake view"
                    width={120}
                    height={72}
                    className="h-full w-full object-cover"
                  />
                </span>{' '}
                feels <em className="italic text-teal-600">exciting &amp; best ever.</em>
              </h2>
              <p className="text-base sm:text-[17px] leading-relaxed text-ink-soft">
                Big booking sites put you in crowded buses and stop answering once you pay. We plan holidays the way we have helped Gujarat families since 2005 — with clear prices, relaxed pacing, and real people on WhatsApp.
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
                Since our travel team sits right next to <strong className="text-ink">TESCA Visa Consultancy</strong>, visas for China, Singapore, and Dubai happen under the same roof — no chasing agents.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/about" className="btn-primary">
                  About TESCA →
                </Link>
                <Link href="/services" className="btn-outline-dark">
                  Visa Help &amp; Services
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.12} className="lg:col-span-6">
              <div className="relative">
                <ScrollCameraFrame
                  src="/images/family-experience.jpg"
                  alt="Indian family enjoying morning tea together on a wooden balcony overlooking snowy Himalayan peaks"
                  width={800}
                  height={600}
                  className="aspect-[4/3]"
                />
                <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-7 lg:-left-7 lg:max-w-xs rounded-2xl border border-teal-950/10 bg-white p-5 shadow-[0_18px_40px_-14px_rgba(4,32,34,0.2)]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600">
                    Made for Indian Families
                  </p>
                  <p className="mt-1.5 font-display text-sm font-bold text-teal-950 leading-snug">
                    Private cars, clean hotels, and veg or Jain food ready on every route.
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Curved divider into Soft Teal */}
      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="wave" />
      </div>

      {/* 4. INDIA TRIPS: SHIMLA, MANALI & KASHMIR */}
      <section id="featured-horizons" className="py-16 lg:py-24 bg-canvas-soft">
        <div className="container-ed space-y-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between pb-4">
            <ScrollReveal className="max-w-2xl space-y-3">
              <span className="eyebrow">India &amp; Family Trips</span>
              <h2 className="font-editorial text-3xl sm:text-5xl font-medium leading-[1.08] text-teal-950">
                Not sure which place fits your budget, travel month, and <em className="italic text-amber-600">family age group?</em>
              </h2>
              <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                Compare comfortable mountain-view trips in Shimla, Manali, and Kashmir — or tell us your dates and we&apos;ll shortlist the best options.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a href={pickTripWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp !min-h-[44px] !px-5 !py-2.5 !text-xs sm:!text-sm">
                  Ask Us on WhatsApp →
                </a>
                <a href="#trip-inquiry-form" className="btn-outline-dark !min-h-[44px] !px-5 !py-2.5 !text-xs sm:!text-sm">
                  Fill Inquiry Form ↓
                </a>
              </div>
            </ScrollReveal>
            <Link href="/destinations?region=domestic" className="btn-outline-dark shrink-0 w-fit">
              All India Trips →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-7">
              <MorphLink
                href={`/destinations/${shimlaManali.slug}`}
                morphSrc={shimlaManali.image}
                morphAlt={shimlaManali.imageAlt}
                className="group relative flex h-full min-h-[420px] sm:min-h-[490px] overflow-hidden rounded-[2rem] bg-teal-950 shadow-[0_24px_56px_-24px_rgba(4,32,34,0.28)] flex-col justify-end p-7 sm:p-10 text-white active:scale-[0.99] transition-transform"
              >
                <img
                  data-morph-source
                  src={shimlaManali.image}
                  alt={shimlaManali.imageAlt}
                  width={1000}
                  height={750}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/35 to-transparent" />

                <div className="relative z-10 space-y-3 max-w-xl">
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-950">
                      Most Popular
                    </span>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                      {shimlaManali.duration}
                    </span>
                  </div>
                  <h3 className="font-editorial text-4xl sm:text-5xl font-medium leading-tight">
                    {shimlaManali.name}
                  </h3>
                  <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                    {shimlaManali.tagline}
                  </p>
                  <div className="flex flex-wrap items-center gap-6 pt-3">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                        Starting from
                      </span>
                      <span className="font-display text-2xl sm:text-3xl font-bold">
                        {shimlaManali.priceFrom}
                      </span>
                      <span className="text-xs text-white/75"> / person</span>
                    </div>
                    <span className="rounded-full bg-white px-5 py-2.5 text-xs font-bold text-teal-950 transition group-hover:bg-amber-400">
                      See 7-Day Plan →
                    </span>
                  </div>
                </div>
              </MorphLink>
            </ScrollReveal>

            <div className="lg:col-span-5 flex flex-col gap-6">
              <ScrollReveal delay={0.08} className="flex-1">
                <MorphLink
                  href={`/destinations/${shimlaWeekend.slug}`}
                  morphSrc={shimlaWeekend.image}
                  morphAlt={shimlaWeekend.imageAlt}
                  className="group relative flex h-full min-h-[230px] overflow-hidden rounded-[2rem] bg-teal-950 shadow-card flex-col justify-end p-6 text-white active:scale-[0.99] transition-transform"
                >
                  <img
                    data-morph-source
                    src={shimlaWeekend.image}
                    alt={shimlaWeekend.imageAlt}
                    width={800}
                    height={600}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/35 to-transparent" />
                  <div className="relative z-10 flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                        {shimlaWeekend.duration} • Short Break
                      </p>
                      <h3 className="font-editorial text-2xl sm:text-3xl font-medium">
                        {shimlaWeekend.name}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[10px] uppercase tracking-wider text-white/70">
                        From
                      </span>
                      <span className="font-display text-xl font-bold text-white">
                        {shimlaWeekend.priceFrom}
                      </span>
                    </div>
                  </div>
                </MorphLink>
              </ScrollReveal>

              <ScrollReveal delay={0.14} className="flex-1">
                <Link
                  href="/contact"
                  className="group relative flex h-full min-h-[230px] overflow-hidden rounded-[2rem] bg-teal-950 shadow-card flex-col justify-end p-6 text-white"
                >
                  <img
                    src="/images/friends-trek.jpg"
                    alt="Group of young Indian friends hiking along a scenic pine-lined mountain trail near Manali"
                    width={800}
                    height={600}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/35 to-transparent" />
                  <div className="relative z-10 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                      Group Tours
                    </p>
                    <h3 className="font-editorial text-2xl font-medium leading-snug">
                      Friends, big families &amp; office trips →
                    </h3>
                  </div>
                </Link>
              </ScrollReveal>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <ScrollReveal>
              <MorphLink
                href={`/destinations/${kashmir.slug}`}
                morphSrc={kashmir.image}
                morphAlt={kashmir.imageAlt}
                className="group relative min-h-[260px] overflow-hidden rounded-[2rem] bg-teal-950 shadow-card flex flex-col justify-end p-7 text-white active:scale-[0.99] transition-transform"
              >
                <img
                  data-morph-source
                  src={kashmir.image}
                  alt={kashmir.imageAlt}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-teal-950/90 via-teal-950/35 to-transparent" />
                <div className="relative z-10 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                      {kashmir.duration} • Houseboat Stay
                    </p>
                    <h3 className="font-editorial text-3xl font-medium">{kashmir.name}</h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-[10px] uppercase tracking-wider text-white/70">
                      From
                    </span>
                    <span className="font-display text-2xl font-bold">{kashmir.priceFrom}</span>
                  </div>
                </div>
              </MorphLink>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <Link
                href="/services"
                className="group relative min-h-[260px] overflow-hidden rounded-[2rem] border border-teal-950/10 bg-white shadow-card grid grid-cols-1 sm:grid-cols-12 h-full"
              >
                <div className="sm:col-span-5 relative overflow-hidden bg-teal-50 min-h-[180px]">
                  <img
                    src="/images/travel-concierge.jpg"
                    alt="Travelers in a sunlit international airport departure lounge with carry-on luggage, a teal passport folio, and a jet outside at sunrise"
                    width={600}
                    height={450}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="sm:col-span-7 flex flex-col justify-center gap-2.5 p-7">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-700">
                    All Under One Roof
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-teal-950 leading-tight">
                    Visas, flights &amp; travel insurance sorted.
                  </h3>
                  <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                    Fast help for China, Singapore &amp; Dubai family filings.
                  </p>
                  <span className="pt-1 text-xs font-bold text-teal-700 group-hover:text-amber-600 transition-colors">
                    See Travel Help →
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Curved divider into Dark Teal */}
      <div className="bg-canvas-soft">
        <CurvedDivider fill="#042022" variant="swoop" />
      </div>

      {/* 5. WORLD TRIPS + <FlexCarousel /> LIQUID GLASS SHOWCASE (Low-Key Lighting Stage) */}
      <section className="low-key-stage relative py-16 lg:py-24 text-white overflow-hidden">

        <div className="relative z-10 space-y-12">
          <div className="container-ed flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <ScrollReveal className="max-w-2xl space-y-3">
              <span className="eyebrow-dark">World Trips</span>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-white">
                Explore every trip{' '}
                <span className="inline-flex align-middle mx-1 h-10 w-18 sm:h-11 sm:w-20 overflow-hidden rounded-full border border-white/30">
                  <img
                    src="/images/thailand.jpg"
                    alt="Thailand lagoon"
                    width={100}
                    height={64}
                    className="h-full w-full object-cover"
                  />
                </span>{' '}
                with <em className="italic text-amber-400">zero stress.</em>
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Swipe through our favorite routes across India, Asia, and the Gulf — backed by our in-house visa team.
              </p>
            </ScrollReveal>
            <Link href="/destinations?region=international" className="btn-outline-light shrink-0 w-fit">
              Compare All Trips →
            </Link>
          </div>

          {/* React Bits FlexCarousel (WebGL liquid lens) */}
          <DestinationCarouselSection destinations={allDestinations} />

          <CurvedTextRibbon tone="dark" />

          {/* Clean 3-column world grid below carousel */}
          <div className="container-ed grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[china, thailand, dubai, singapore, bali].map((dest, i) => (
              <ScrollReveal
                key={dest.slug}
                delay={i * 0.05}
                className={i === 0 ? 'lg:col-span-2' : ''}
              >
                <MorphLink
                  href={`/destinations/${dest.slug}`}
                  morphSrc={dest.image}
                  morphAlt={dest.imageAlt}
                  className="group relative flex min-h-[300px] lg:min-h-[340px] h-full overflow-hidden rounded-[2rem] border border-white/10 flex-col justify-end p-6 sm:p-8 active:scale-[0.99] transition-transform"
                >
                  <img
                    data-morph-source
                    src={dest.image}
                    alt={dest.imageAlt}
                    width={900}
                    height={650}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-teal-950/92 via-teal-950/32 to-transparent" />
                  <div className="relative z-10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-300">
                      <span className="uppercase tracking-[0.12em]">{dest.regionLabel}</span>
                      <span>{dest.duration}</span>
                    </div>
                    <h3 className="font-editorial text-3xl font-medium">{dest.name}</h3>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-sm font-bold text-white">From {dest.priceFrom}</span>
                      <span className="text-xs font-semibold text-white/80 group-hover:text-amber-300 transition-colors">
                        See Plan →
                      </span>
                    </div>
                  </div>
                </MorphLink>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Curved divider back to Bone White */}
      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      {/* 6. INTERACTIVE DAY-BY-DAY PLAN PREVIEW */}
      <section className="py-16 lg:py-24 bg-canvas">
        <div className="container-ed space-y-10">
          <ScrollReveal className="max-w-2xl space-y-3">
            <span className="eyebrow">Sample Plans</span>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-teal-950">
              See what each day <em className="italic text-teal-600">looks like.</em>
            </h2>
            <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
              Pick a destination below to check the daily plan, best months to go, and visa info before asking for your quote.
            </p>
          </ScrollReveal>

          <EditorialItinerary destinations={itineraryShowcase} />
        </div>
      </section>

      {/* Curved divider into Soft Teal */}
      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="wave" />
      </div>

      {/* 7. WHY TRAVEL WITH US */}
      <section className="py-16 lg:py-24 bg-canvas-soft">
        <div className="container-ed space-y-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <ScrollReveal className="lg:col-span-7 space-y-3">
              <span className="eyebrow">Why TESCA</span>
              <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-teal-950">
                Four simple promises we keep.
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5">
              <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                From the same Surat team behind TESCA Visa Consultancy &amp; Spoken English — trusted by families since 2005.
              </p>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TRAVEL_PILLARS.map((pillar, i) => {
              const borderTone =
                pillar.accent === 'amber'
                  ? 'border-t-amber-500'
                  : pillar.accent === 'teal'
                  ? 'border-t-teal-600'
                  : pillar.accent === 'emerald'
                  ? 'border-t-emerald-600'
                  : 'border-t-teal-950';
              return (
                <ScrollReveal key={pillar.number} delay={i * 0.06}>
                  <article
                    className={`rounded-3xl border border-teal-950/8 border-t-4 ${borderTone} bg-white p-7 shadow-card flex h-full flex-col justify-between gap-6 transition-transform duration-300 hover:-translate-y-1`}
                  >
                    <div className="space-y-4">
                      <span className="font-editorial text-4xl font-medium text-teal-950/20">
                        {pillar.number}
                      </span>
                      <h3 className="font-display text-lg font-bold text-teal-950 leading-snug">
                        {pillar.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-soft">{pillar.description}</p>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal>
            <div className="low-key-stage rounded-[2rem] border border-white/10 px-6 py-8 sm:px-10 sm:py-10 text-white grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
                  In-House Visa Team
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-medium">
                  Booked or planned the trip, but stuck with tourist visa papers?
                </h3>
                <div className="flex flex-wrap gap-2 pt-2 text-xs font-medium text-white/85">
                  {[
                    'China Sticker Visa',
                    'Singapore e-Visa',
                    'UAE / Dubai Visa',
                    'Thailand Entry Help',
                    'Travel Insurance',
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/15 bg-white/8 px-3 py-1"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 pt-3">
                  <Link href="/services" className="btn-amber shrink-0 w-fit">
                    See Visa Help →
                  </Link>
                  <a href={visaHelpWa} target="_blank" rel="noopener noreferrer" className="btn-outline-light shrink-0 w-fit">
                    WhatsApp Visa Team
                  </a>
                </div>
              </div>
              <div className="lg:col-span-5">
                <TripKitExploded tone="dark" />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Curved divider back to Bone White */}
      <div className="bg-canvas-soft">
        <CurvedDivider fill="#faf9f6" variant="swoop" />
      </div>

      {/* 8. HAPPY TRAVELERS */}
      <section className="py-16 lg:py-24 bg-canvas">
        <div className="container-ed space-y-12">
          <ScrollReveal className="max-w-2xl space-y-3">
            <span className="eyebrow">Traveler Stories</span>
            <h2 className="font-editorial text-4xl sm:text-5xl font-medium leading-[1.08] text-teal-950">
              Memories families bring <em className="italic text-amber-600">home.</em>
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <ScrollReveal key={t.author} delay={i * 0.08}>
                <figure className="flex h-full flex-col justify-between rounded-[1.75rem] border border-teal-950/10 bg-white p-8 shadow-card">
                  <div className="space-y-4">
                    <span className="inline-block rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-700">
                      {t.type}
                    </span>
                    <blockquote className="font-editorial text-xl leading-snug text-teal-950">
                      “{t.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-8 border-t border-teal-950/8 pt-5">
                    <p className="font-display text-sm font-bold text-teal-950">{t.author}</p>
                    <p className="text-xs font-semibold text-amber-700 mt-0.5">{t.route}</p>
                    <p className="text-xs text-ink-muted">{t.origin}</p>
                  </figcaption>
                </figure>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8.5. THE TESCA GROUP */}
      <TescaGroupSection className="pt-4 pb-16 lg:pb-24 bg-canvas" />

      {/* Curved divider into Soft Teal */}
      <div className="bg-canvas">
        <CurvedDivider fill="#f2f8f8" variant="arch" />
      </div>

      {/* 9. FAQ + INQUIRY FORM (with FoldSend animated submit button) */}
      <section className="py-16 lg:py-24 bg-canvas-soft">
        <div className="container-ed">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <ScrollReveal className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                <span className="eyebrow">Common Questions</span>
                <h2 className="font-editorial text-3xl sm:text-[42px] font-medium leading-[1.08] text-teal-950">
                  Want an exact day-by-day plan and final price before you say yes?
                </h2>
                <p className="text-sm sm:text-base text-ink-soft leading-relaxed">
                  Share your dates, travelers, and budget — get a clear plan with visas, veg &amp; Jain food, and final ₹ pricing before paying anything.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <a href="#trip-inquiry-form" className="btn-primary !min-h-[44px] !px-5 !py-2.5 !text-xs sm:!text-sm">
                    Fill the Inquiry Form →
                  </a>
                  <a href={quoteWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp !min-h-[44px] !px-5 !py-2.5 !text-xs sm:!text-sm">
                    Get Quote on WhatsApp
                  </a>
                </div>
              </div>

              <HomeFaq />
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-6 lg:sticky lg:top-28">
              <div id="trip-inquiry-form" className="scroll-mt-28">
                <TripInquiryForm />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}
