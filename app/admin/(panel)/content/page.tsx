import type { Metadata } from 'next';
import { ContentSection } from '@/app/admin/(panel)/_components/Phase2Sections';

export const metadata: Metadata = { title: 'Content performance' };

export default function Page() {
  return (
    <ContentSection />
  );
}
