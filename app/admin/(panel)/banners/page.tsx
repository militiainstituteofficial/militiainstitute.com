import type { Metadata } from 'next';
import BannersSection from '@/app/admin/(panel)/_components/BannersSection';

export const metadata: Metadata = { title: 'Banners & popups' };

export default function Page() {
  return (
    <BannersSection />
  );
}
