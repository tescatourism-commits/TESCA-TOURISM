import { AdminPlansSkeleton } from '@/components/Skeleton';

export default function AdminTripsLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="skeleton h-9 w-56 rounded-xl" />
          <div className="skeleton h-4 w-72 rounded-md" />
        </div>
        <div className="skeleton h-11 w-36 rounded-full" />
      </div>
      <AdminPlansSkeleton count={6} />
    </div>
  );
}
