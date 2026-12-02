import type { Metadata } from 'next';
import AnalyticsPage from '@/app/admin/(panel)/_data/AnalyticsPage';
import { ContactSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { getContact } from '@/app/admin/(panel)/_data/queries';
import type { Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Contact actions' };

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return <AnalyticsPage searchParams={searchParams} render={async (r) => <ContactSection data={await getContact(r)} />} />;
}
