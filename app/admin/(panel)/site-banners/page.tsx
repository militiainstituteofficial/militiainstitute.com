import type { Metadata } from 'next';
import { createClient } from '@/app/lib/supabase/server';
import { BANNER_IDS, isBannerIcon, photoUrl, todayIST } from '@/app/lib/banners';
import BannerControls, { type BannerRow } from '@/app/admin/(panel)/site-banners/BannerControls';

export const metadata: Metadata = { title: 'Site banners' };

// Raw admin values (empty = default copy), read fresh rather than through the public cache.
export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from('banners').select('id, enabled, title, body, icon, starts_on, ends_on, image_path, image_x, image_y, image_zoom, image_alt');
  const rows: BannerRow[] = BANNER_IDS.map((id) => {
    const r = data?.find((x) => x.id === id);
    return {
      id, enabled: r?.enabled ?? true, title: r?.title ?? '', body: r?.body ?? '', icon: isBannerIcon(r?.icon) ? r?.icon : 'cap', startsOn: r?.starts_on ?? todayIST(), endsOn: r?.ends_on ?? null,
      photo: r?.image_path ? { src: photoUrl(r.image_path), x: Number(r.image_x), y: Number(r.image_y), zoom: Number(r.image_zoom), alt: r.image_alt ?? '' } : null,
    };
  });
  return <BannerControls rows={rows} />;
}
