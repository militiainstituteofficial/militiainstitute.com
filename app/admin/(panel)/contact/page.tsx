import type { Metadata } from 'next';
import { ContactSection } from '@/app/admin/(panel)/_components/Phase2Sections';

export const metadata: Metadata = { title: 'Contact actions' };

export default function Page() {
  return (
    <ContactSection />
  );
}
