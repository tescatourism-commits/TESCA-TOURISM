import { notFound } from 'next/navigation';
import AdminTripEditor from '@/components/AdminTripEditor';
import { getDestinationRecord } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminEditTripPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const plan = await getDestinationRecord(slug);
  if (!plan) notFound();

  return <AdminTripEditor initialPlan={plan} />;
}
