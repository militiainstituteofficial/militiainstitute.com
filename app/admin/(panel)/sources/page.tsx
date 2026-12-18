import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import SourcesSection from '@/app/admin/(panel)/_components/SourcesSection';
import { getSources } from '@/app/admin/(panel)/_data/queries';
import { SourcesSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Lead sources' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<SourcesSkeleton />} render={async (r) => <SourcesSection data={await getSources(r)} />} />;
}
