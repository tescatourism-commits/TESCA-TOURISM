import AdminGalleryEditor from '@/components/AdminGalleryEditor';
import { getAllGalleryImages } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminNewGalleryPage() {
  const images = await getAllGalleryImages();
  return <AdminGalleryEditor initialItem={null} defaultSortOrder={images.length + 1} />;
}
