import type { Metadata } from 'next';
import GalleryMasonryClient from '@/components/GalleryMasonryClient';
import CurvedDivider from '@/components/CurvedDivider';
import { ScrollCameraStage } from '@/components/ScrollCameraHero';
import { getAllGalleryImages } from '@/lib/content-store';
import { buildBreadcrumbJsonLd, getSiteUrl, safeJsonLd } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Travel Photo Gallery | TESCA Tourism',
  description:
    'Travel photos from Shimla, Manali, Kashmir, Thailand, Dubai, Singapore, China, and Bali tours curated by TESCA Tourism, Surat.',
  keywords: [
    'TESCA Tourism gallery',
    'Shimla Manali travel photos',
    'Bali tour photos',
    'Thailand Dubai Singapore photos',
  ],
  alternates: { canonical: '/gallery' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${getSiteUrl()}/gallery`,
    title: 'Photo Gallery | TESCA Tourism',
    description:
      'Explore photography from India and world destinations planned by TESCA Tourism.',
    images: [{ url: '/images/bali.jpg', width: 1600, height: 1000, alt: 'TESCA Tourism Photo Gallery' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Photo Gallery | TESCA Tourism',
    description: 'Real destination highlights from India, Dubai, Thailand, Singapore, China & Bali.',
    images: ['/images/bali.jpg'],
  },
};

export default async function GalleryPage() {
  const items = await getAllGalleryImages();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Gallery', path: '/gallery' },
            ])
          ),
        }}
      />
      <ScrollCameraStage
        lighting="compact"
        className="min-h-[340px] sm:min-h-[380px] flex flex-col justify-end pt-32 pb-14"
        media={
          <img
            src="/images/bali.jpg"
            alt="Sunset cliffside ocean view in Bali"
            width={1600}
            height={1000}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        }
      >
        <div className="container-ed space-y-4">
          <span className="eyebrow-dark">Photo Gallery</span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium text-white">
            Places worth <em className="italic text-amber-400">seeing live.</em>
          </h1>
          <p className="max-w-2xl text-base text-white/80 leading-relaxed">
            From snowy peaks in Himachal to warm islands across Asia — open any photo to see it big or jump straight to that trip plan.
          </p>
        </div>
      </ScrollCameraStage>

      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="wave" />
      </div>

      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed">
          <GalleryMasonryClient items={items} />
        </div>
      </section>
    </>
  );
}
