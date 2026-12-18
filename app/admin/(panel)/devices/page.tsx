import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import { DevicesSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { getDevices } from '@/app/admin/(panel)/_data/queries';
import { DevicesSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Devices & technical' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<DevicesSkeleton />} render={async (r) => <DevicesSection data={await getDevices(r)} />} />;
}
