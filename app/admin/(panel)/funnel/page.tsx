import type { Metadata } from 'next';
import FunnelSection from '@/app/admin/(panel)/_components/FunnelSection';

export const metadata: Metadata = { title: 'Admissions funnel' };

export default function Page() {
  return (
    <FunnelSection />
  );
}
