import CurvedDivider from '@/components/CurvedDivider';
import { GalleryMasonrySkeleton } from '@/components/Skeleton';

export default function GalleryLoading() {
  return (
    <>
      <section className="pt-32 pb-14 bg-teal-950">
        <div className="container-ed space-y-4">
          <div className="h-7 w-32 rounded-full bg-white/12 animate-pulse" />
          <div className="h-12 sm:h-16 w-80 sm:w-[460px] rounded-2xl bg-white/18 animate-pulse" />
          <div className="h-5 w-full max-w-xl rounded-lg bg-white/12 animate-pulse" />
        </div>
      </section>
      <div className="bg-teal-950">
        <CurvedDivider fill="#faf9f6" variant="wave" />
      </div>
      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed">
          <GalleryMasonrySkeleton />
        </div>
      </section>
    </>
  );
}
