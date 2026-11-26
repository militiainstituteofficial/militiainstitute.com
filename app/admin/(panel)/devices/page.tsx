import type { Metadata } from 'next';
import { DevicesSection } from '@/app/admin/(panel)/_components/Phase2Sections';

export const metadata: Metadata = { title: 'Devices & technical' };

export default function Page() {
  return (
    <DevicesSection />
  );
}
