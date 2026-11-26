import type { Metadata } from 'next';
import { EventsSection } from '@/app/admin/(panel)/_components/ManageSections';

export const metadata: Metadata = { title: 'Events manager' };

export default function Page() {
  return (
    <EventsSection />
  );
}
