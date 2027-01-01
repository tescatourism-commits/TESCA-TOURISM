import CurvedDivider from '@/components/CurvedDivider';
import { DestinationGridSkeleton, Skeleton } from '@/components/Skeleton';

export default function DestinationsLoading() {
  return (
    <>
      <section className="pt-32 pb-12 bg-canvas-soft">
        <div className="container-ed space-y-5">
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="h-12 sm:h-16 w-full max-w-2xl rounded-2xl" />
          <Skeleton className="h-5 w-full max-w-xl rounded-lg" />
        </div>
      </section>
      <div className="bg-canvas-soft">
        <CurvedDivider fill="#faf9f6" variant="arch" />
      </div>
      <section className="py-12 lg:py-20 bg-canvas">
        <div className="container-ed">
          <DestinationGridSkeleton count={6} />
        </div>
      </section>
    </>
  );
}
