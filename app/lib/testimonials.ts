import { cacheLife, cacheTag } from 'next/cache';
import { anon } from '@/app/lib/supabase/anon';
import { testimonials as fallback, type Testimonial } from '@/app/data';

/** Cache tag for testimonial reads; the admin actions call updateTag(TESTIMONIALS_TAG). */
export const TESTIMONIALS_TAG = 'testimonials';
export const TESTIMONIAL_BUCKET = 'testimonial-photos';
/** Public URL of a profile photo (path like "<uuid>.webp", already cropped square by the admin). */
export const testimonialPhotoUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${TESTIMONIAL_BUCKET}/${path}`;

// Throws on a failed read so the failure is not cached; getTestimonials falls back per request instead.
async function read(): Promise<Testimonial[]> {
  'use cache';
  cacheTag(TESTIMONIALS_TAG);
  cacheLife('hours');
  // No published filter here: anon has no grant on that column; the table's RLS policy returns only published rows.
  const { data, error } = await anon.from('testimonials').select('id, name, role, body, rating, featured, photo_path').order('position').order('created_at');
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({ name: r.name, role: r.role, rating: r.rating, text: r.body, featured: r.featured, photo: r.photo_path ? testimonialPhotoUrl(r.photo_path) : undefined }));
}

/** Published testimonials in admin order. A failed read keeps the built-in ones rather than breaking the home page. */
export async function getTestimonials(): Promise<Testimonial[]> {
  try { return await read(); } catch (e) { console.error('testimonials read failed', e); return fallback; }
}
