import type { Metadata } from 'next';
import GalleryMasonryClient from '@/components/GalleryMasonryClient';
import CurvedDivider from '@/components/CurvedDivider';
import { getAllGalleryImages } from '@/lib/content-store';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Photo Gallery | TESCA Tourism',
  description:
    'Travel photos from Shimla, Manali, Kashmir, Thailand, Dubai, Singapore, China, and Bali — planned by TESCA Tourism.',
};

export default async function GalleryPage() {
  const items = await getAllGalleryImages();

  return (
    <>
      <section className="pt-32 pb-14 bg-teal-950 text-white">
        <div className="container-ed space-y-4">
          <span className="eyebrow-dark">Photo Gallery</span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium text-white">
            Places worth <em className="italic text-amber-400">seeing live.</em>
          </h1>
          <p className="max-w-2xl text-base text-white/80 leading-relaxed">
            From snowy peaks in Himachal to warm islands across Asia — open any photo to see it big or jump straight to that trip plan.
          </p>
        </div>
      </section>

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
