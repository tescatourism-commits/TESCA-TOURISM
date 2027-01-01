import { AdminGallerySkeleton } from '@/components/Skeleton';

export default function AdminGalleryLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="skeleton h-9 w-48 rounded-xl" />
          <div className="skeleton h-4 w-72 rounded-md" />
        </div>
        <div className="skeleton h-11 w-32 rounded-full" />
      </div>
      <AdminGallerySkeleton count={8} />
    </div>
  );
}
