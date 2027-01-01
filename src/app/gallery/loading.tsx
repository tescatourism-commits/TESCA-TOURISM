import CurvedDivider from '@/components/CurvedDivider';
import { GalleryMasonrySkeleton, Skeleton } from '@/components/Skeleton';

export default function GalleryLoading() {
  return (
    <>
      <section className="pt-32 pb-12 bg-canvas-soft">
        <div className="container-ed space-y-4">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-12 sm:h-16 w-80 sm:w-[460px] rounded-2xl" />
          <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
        </div>
      </section>
      <div className="bg-canvas-soft">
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
