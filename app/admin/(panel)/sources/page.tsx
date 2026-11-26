import type { Metadata } from 'next';
import SourcesSection from '@/app/admin/(panel)/_components/SourcesSection';

export const metadata: Metadata = { title: 'Lead sources' };

export default function Page() {
  return (
    <SourcesSection />
  );
}
