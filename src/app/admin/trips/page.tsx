import AdminTripsList from '@/components/AdminTripsList';
import { getAllDestinations } from '@/lib/content-store';

export const dynamic = 'force-dynamic';

export default async function AdminTripsPage() {
  const plans = await getAllDestinations();
  return <AdminTripsList initialPlans={plans} />;
}
