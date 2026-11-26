import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminPanelLoading from '@/app/admin/(panel)/loading';
import OverviewSection from '@/app/admin/(panel)/_components/OverviewSection';

export const metadata: Metadata = { title: 'Overview' };

export default function Page() {
  return (
    <Suspense fallback={<AdminPanelLoading />}>
      <OverviewSection />
    </Suspense>
  );
}
