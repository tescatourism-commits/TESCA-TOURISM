import CurvedDivider from '@/components/CurvedDivider';
import { DestinationGridSkeleton } from '@/components/Skeleton';

export default function DestinationsLoading() {
  return (
    <>
      <section className="pt-32 pb-14 bg-teal-950">
        <div className="container-ed space-y-5">
          <div className="h-7 w-36 rounded-full bg-white/12 animate-pulse" />
          <div className="h-12 sm:h-16 w-full max-w-2xl rounded-2xl bg-white/18 animate-pulse" />
          <div className="h-5 w-full max-w-xl rounded-lg bg-white/12 animate-pulse" />
        </div>
      </section>
      <div className="bg-teal-950">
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
