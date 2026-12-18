import type { Metadata } from 'next';
import { createClient } from '@/app/lib/supabase/server';
import { galleryPhotoUrl } from '@/app/lib/gallery';
import GalleryManager from '@/app/admin/(panel)/gallery/GalleryManager';

export const metadata: Metadata = { title: 'Gallery manager' };

// Every photo, hidden ones included, read fresh rather than through the public cache.
export default async function Page() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('gallery_photos').select('id, path, caption, alt, category, published, width, height').order('position').order('created_at');
  return <GalleryManager failed={!!error} rows={(data ?? []).map(({ path, ...r }) => ({ ...r, url: galleryPhotoUrl(path) }))} />;
}
