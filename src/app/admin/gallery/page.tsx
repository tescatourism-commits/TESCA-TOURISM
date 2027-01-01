import AdminGalleryList from '@/components/AdminGalleryList';
import { getAllGalleryImages } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const images = await getAllGalleryImages();
  return <AdminGalleryList initialImages={images} />;
}
