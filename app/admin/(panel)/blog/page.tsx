import type { Metadata } from 'next';
import { BlogSection } from '@/app/admin/(panel)/_components/ManageSections';

export const metadata: Metadata = { title: 'Blog manager' };

export default function Page() {
  return (
    <BlogSection />
  );
}
