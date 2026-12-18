import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import { ContentSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { getContent } from '@/app/admin/(panel)/_data/queries';
import { ContentSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Content performance' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<ContentSkeleton />} render={async (r) => <ContentSection data={await getContent(r)} />} />;
}
