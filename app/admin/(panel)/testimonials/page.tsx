import type { Metadata } from 'next';
import { createClient } from '@/app/lib/supabase/server';
import { testimonialPhotoUrl } from '@/app/lib/testimonials';
import TestimonialManager from '@/app/admin/(panel)/testimonials/TestimonialManager';

export const metadata: Metadata = { title: 'Testimonials' };

// Every testimonial, hidden ones included, read fresh rather than through the public cache.
export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.from('testimonials').select('id, name, role, body, rating, featured, published, photo_path').order('position').order('created_at');
  return <TestimonialManager rows={(data ?? []).map(({ photo_path, ...r }) => ({ ...r, photo: photo_path ? testimonialPhotoUrl(photo_path) : null }))} />;
}
