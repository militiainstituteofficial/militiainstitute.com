import type { Metadata } from 'next';
import { ReportsSection } from '@/app/admin/(panel)/_components/Phase2Sections';

export const metadata: Metadata = { title: 'Reports & alerts' };

export default function Page() {
  return (
    <ReportsSection />
  );
}
