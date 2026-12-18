import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import { ContactSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { getContact } from '@/app/admin/(panel)/_data/queries';
import { ContactSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Contact actions' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} fallback={<ContactSkeleton />} render={async (r) => <ContactSection data={await getContact(r)} />} />;
}
