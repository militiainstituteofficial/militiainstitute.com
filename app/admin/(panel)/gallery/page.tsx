import type { Metadata } from 'next';
import { GallerySection } from '@/app/admin/(panel)/_components/ManageSections';

export const metadata: Metadata = { title: 'Gallery manager' };

export default function Page() {
  return (
    <GallerySection />
  );
}
