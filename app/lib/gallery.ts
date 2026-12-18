import { cacheLife, cacheTag } from 'next/cache';
import { anon } from '@/app/lib/supabase/anon';

/** Cache tag for gallery reads; the admin actions call updateTag(GALLERY_TAG). */
export const GALLERY_TAG = 'gallery';
export const GALLERY_BUCKET = 'gallery-photos';
export const galleryPhotoUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${GALLERY_BUCKET}/${path}`;

export type Photo = { src: string; width: number; height: number; alt: string; caption: string; cat: string };

// Throws on a failed read so the failure is not cached; getGalleryPhotos returns [] per request instead.
async function read(): Promise<Photo[]> {
  'use cache';
  cacheTag(GALLERY_TAG);
  cacheLife('hours');
  // The table's RLS policy returns only published rows to anon.
  const { data, error } = await anon.from('gallery_photos').select('path, caption, alt, category, width, height').order('position').order('created_at');
  // PGRST205: table not created yet (supabase/gallery.sql not run). That means "none", not a failure.
  if (error && error.code !== 'PGRST205') throw new Error(error.message);
  return (data ?? []).map((r) => ({ src: galleryPhotoUrl(r.path), width: r.width, height: r.height, alt: r.alt, caption: r.caption, cat: r.category }));
}

/** Published photos in admin order. A failed read shows the empty state rather than breaking the page. */
export async function getGalleryPhotos(): Promise<Photo[]> {
  try { return await read(); } catch (e) { console.error('gallery read failed', e); return []; }
}
