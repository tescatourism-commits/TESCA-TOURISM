import { AdminLeadsSkeleton } from '@/components/Skeleton';

export default function AdminLeadsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="skeleton h-9 w-56 rounded-xl" />
        <div className="skeleton h-4 w-80 max-w-full rounded-md" />
      </div>
      <AdminLeadsSkeleton rows={5} />
    </div>
  );
}
