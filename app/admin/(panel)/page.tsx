import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import OverviewSection from '@/app/admin/(panel)/_components/OverviewSection';
import { getOverviewKpis } from '@/app/admin/(panel)/_data/queries';
import { OverviewSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Overview' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<OverviewSkeleton welcome />} render={async (r) => <OverviewSection kpis={await getOverviewKpis(r)} range={r} />} />;
}
