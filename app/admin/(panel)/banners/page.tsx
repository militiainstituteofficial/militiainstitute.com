import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import BannersSection from '@/app/admin/(panel)/_components/BannersSection';
import { getBanners } from '@/app/admin/(panel)/_data/queries';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Banners & popups' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} render={async (r) => <BannersSection data={await getBanners(r)} />} />;
}
