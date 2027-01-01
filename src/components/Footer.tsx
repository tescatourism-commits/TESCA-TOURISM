import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { SITE, buildWhatsAppUrl } from '@/data/site';
import { getAllDestinations } from '@/lib/content-store';
import FooterAdventureLoader from './FooterAdventureLoader';

export default async function Footer() {
  const allDestinations = await getAllDestinations();
  const domestic = allDestinations.filter((d) => d.category === 'domestic');
  const international = allDestinations.filter((d) => d.category === 'international');
  const footerWa = buildWhatsAppUrl('Hi TESCA Tourism, I want to ask about a tour package.');
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-[#073336] text-white overflow-hidden">
      {/* Full-bleed twilight ocean background clearly visible with soft light scrim */}
      <img
        src="/images/footer-horizon.jpg"
        alt=""
        aria-hidden="true"
        width={1920}
        height={1080}
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,44,47,0.52) 0%, rgba(6,44,47,0.34) 55%, rgba(4,32,34,0.28) 100%)',
        }}
      />

      <FooterAdventureLoader />

      <div className="container-ed relative z-10 pt-16 pb-10 lg:pt-20 lg:pb-12">
        <div className="mb-14 flex flex-col gap-6 rounded-[2rem] border border-white/20 bg-white/[0.10] p-7 sm:p-10 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl space-y-2">
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-white drop-shadow-sm">
              Ready for your next <em className="italic text-amber-300">trip?</em>
            </h2>
            <p className="text-sm text-white/90">
              Talk straight with our Surat team for a simple custom plan and price within 24 hours.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a href={footerWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
              WhatsApp {SITE.phoneDisplay}
            </a>
            <Link href="/contact" className="btn-outline-light">
              Get a Quote →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" aria-label="TESCA Tourism home" className="inline-flex">
              <div className="rounded-2xl bg-white/95 px-3.5 py-2 shadow-sm">
                <img
                  src="/images/tesca-tourism-logo.png"
                  alt="TESCA Tourism"
                  width={254}
                  height={100}
                  className="h-11 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/90 drop-shadow-xs">
              The travel wing of the TESCA Group — trusted by families in Gujarat since 2005 for honest prices, smooth visas, and happy trips.
            </p>
            <div className="space-y-1.5 text-sm text-white">
              <p>
                <a
                  href={`tel:+91${SITE.phoneRaw}`}
                  className="hover:text-amber-300 transition-colors font-semibold"
                >
                  {SITE.phoneDisplay}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${SITE.email}`}
                  className="hover:text-amber-300 transition-colors"
                >
                  {SITE.email}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              India
            </h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              {domestic.slice(0, 6).map((d) => (
                <li key={d.slug}>
                  <Link href={`/destinations/${d.slug}`} className="hover:text-white transition-colors">
                    {d.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/destinations?region=domestic"
                  className="text-teal-200 hover:text-white transition-colors font-medium"
                >
                  All India Trips →
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Abroad
            </h3>
            <ul className="space-y-2.5 text-sm text-white/90">
              {international.slice(0, 6).map((d) => (
                <li key={d.slug}>
                  <Link href={`/destinations/${d.slug}`} className="hover:text-white transition-colors">
                    {d.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/destinations?region=international"
                  className="text-teal-200 hover:text-white transition-colors font-medium"
                >
                  All World Trips →
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
              Surat Offices
            </h3>
            <div className="space-y-4 text-sm text-white/90">
              {SITE.branches.map((branch) => (
                <div key={branch.name} className="space-y-1">
                  <p className="font-semibold text-white">{branch.name}</p>
                  <p className="leading-relaxed">{branch.address}</p>
                  <p className="text-xs text-white/75">{branch.hours}</p>
                  <a
                    href={branch.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-amber-300 hover:text-white transition-colors underline decoration-amber-300/40 underline-offset-4"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    View on Map
                    <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-xs text-white/85">
              {SITE.sisterSites.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-300 transition-colors underline decoration-white/30 underline-offset-4"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/20 pt-7 text-xs text-white/85 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {SITE.name}. Part of the TESCA Group (Since 2005).</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/services" className="hover:text-white transition-colors">
              Visa &amp; Help
            </Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Booking Terms
            </Link>
          </div>
        </div>
      </div>

      {/* Giant edge-to-edge TOURISM watermark with bigger amber TESCA + accent line left-aligned just above it */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-10 flex items-end justify-center overflow-hidden px-3 pt-6 pb-0"
      >
        <div className="inline-flex flex-col items-start leading-none">
          <div className="mb-1.5 sm:mb-2.5 flex w-full items-center gap-4 sm:gap-6">
            <span className="select-none whitespace-nowrap pl-[0.04em] font-display text-[7vw] sm:text-[5.5vw] font-bold uppercase tracking-[0.14em] leading-none text-amber-400 drop-shadow-sm">
              TESCA
            </span>
            <span className="h-[2px] flex-1 rounded-full bg-amber-400/75" />
          </div>
          <span className="select-none whitespace-nowrap font-display text-[15.2vw] font-bold leading-[0.8] tracking-[-0.03em] text-white/85">
            TOURISM
          </span>
        </div>
      </div>
    </footer>
  );
}
