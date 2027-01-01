import { notFound } from 'next/navigation';
import AdminGalleryEditor from '@/components/AdminGalleryEditor';
import { getGalleryImageById } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminEditGalleryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getGalleryImageById(id);
  if (!item) notFound();

  return <AdminGalleryEditor initialItem={item} />;
}
