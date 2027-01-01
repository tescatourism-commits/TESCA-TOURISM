import type { Metadata } from 'next';
import Link from 'next/link';
import DestinationExplorer from '@/components/DestinationExplorer';
import CurvedDivider from '@/components/CurvedDivider';
import { ScrollCameraStage } from '@/components/ScrollCameraHero';
import { getAllDestinations } from '@/lib/content-store';
import { SITE, buildWhatsAppUrl } from '@/data/site';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Destinations & Tour Packages | TESCA Tourism',
  description:
    'Browse India and world tour packages from TESCA Tourism: Shimla & Manali, Kashmir, Thailand, Dubai, Singapore, China & Bali.',
};

export default async function DestinationsPage() {
  const destinations = await getAllDestinations();
  const customWa = buildWhatsAppUrl(
    'Hi TESCA Tourism, I want a custom holiday plan for another place (Kerala, Europe, Vietnam, etc.).'
  );

  return (
    <>
      <ScrollCameraStage
        lighting="compact"
        className="min-h-[340px] sm:min-h-[390px] flex flex-col justify-end pt-32 pb-14"
        media={
          <img
            src="/images/kashmir.jpg"
            alt="Scenic Dal Lake waters framed by Himalayan peaks"
            width={1600}
            height={1000}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        }
      >
        <div className="container-ed space-y-5">
          <span className="eyebrow-dark">All Destinations</span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium leading-[1.06] text-white max-w-3xl">
            India hills &amp; world cities, planned at an <em className="italic text-amber-400">easy pace.</em>
          </h1>
          <p className="max-w-2xl text-base text-white/80 leading-relaxed">
            Filter our top trips below. Every plan shows clear ₹ starting prices, visa details, and the best months to travel — and we can adjust any day for your family or group.
          </p>
        </div>
      </ScrollCameraStage>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>

      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed">
          <DestinationExplorer destinations={destinations} />

          <div className="mt-16 rounded-[2rem] bg-teal-950 p-8 sm:p-12 text-white flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-400">
                Want Somewhere Else?
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-medium">
                Thinking of Vietnam, Kerala, Japan, or Europe?
              </h2>
              <p className="text-sm text-white/75 leading-relaxed">
                We also build custom flight, hotel, and visa plans anywhere you want to go. Send us your dates for a quick quote.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a href={customWa} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                WhatsApp {SITE.phoneDisplay}
              </a>
              <Link href="/contact" className="btn-outline-light">
                Ask For a Quote →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
