import AdminTripEditor from '@/components/AdminTripEditor';
import { getAllDestinations } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminNewTripPage() {
  const existing = await getAllDestinations();
  return <AdminTripEditor initialPlan={null} defaultSortOrder={existing.length + 1} />;
}
