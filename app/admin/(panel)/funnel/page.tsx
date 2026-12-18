import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import FunnelSection from '@/app/admin/(panel)/_components/FunnelSection';
import { getFunnel } from '@/app/admin/(panel)/_data/queries';
import { FunnelSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Admissions funnel' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<FunnelSkeleton />} render={async (r) => <FunnelSection data={await getFunnel(r)} range={r} />} />;
}
