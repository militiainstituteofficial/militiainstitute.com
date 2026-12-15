import { cacheLife, cacheTag } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { TESTIMONIALS_TAG } from '@/app/lib/testimonials';
import { YT_ID } from '@/app/lib/youtube';

// Video testimonials: their own kind of testimonial (just a student's YouTube Short/video), separate from the written ones.
// Kept as one ordered JSON list in a private Storage bucket, so they need no database change. Server-only (service-role client).
// shortcut: read-modify-write of one file, so two admins saving at the same instant can lose one change; move to a table if that ever bites.
const BUCKET = 'testimonial-videos';
const FILE = 'videos.json';

export type VideoTestimonial = { id: string; videoId: string; published: boolean };

const valid = (v: unknown): v is VideoTestimonial => {
  const o = v as VideoTestimonial;
  return !!o && typeof o.id === 'string' && typeof o.published === 'boolean' && YT_ID.test(o.videoId);
};

/** Every video testimonial in admin order, hidden ones included. Empty until the first is added; throws on other read failures. */
export async function readVideoTestimonials(db = adminClient()): Promise<VideoTestimonial[]> {
  const { data, error } = await db.storage.from(BUCKET).download(FILE);
  if (error) {
    // Missing bucket or file (nothing saved yet) comes back as a 400/404 "not found".
    if (/not found/i.test(error.message)) return [];
    throw new Error(error.message);
  }
  const list: unknown = JSON.parse(await data.text());
  return Array.isArray(list) ? list.filter(valid) : [];
}

/** Replaces the whole list. Creates the private bucket on first use. */
export async function writeVideoTestimonials(list: VideoTestimonial[], db = adminClient()) {
  const body = new Blob([JSON.stringify(list)], { type: 'application/json' });
  const put = () => db.storage.from(BUCKET).upload(FILE, body, { contentType: 'application/json', upsert: true, cacheControl: '0' });
  let { error } = await put();
  if (error && /not found/i.test(error.message)) {
    const made = await db.storage.createBucket(BUCKET, { public: false });
    if (made.error && !/already exists/i.test(made.error.message)) throw new Error(made.error.message);
    ({ error } = await put());
  }
  if (error) throw new Error(error.message);
}

async function readPublished() {
  'use cache';
  cacheTag(TESTIMONIALS_TAG);
  cacheLife('hours');
  return (await readVideoTestimonials()).filter((v) => v.published);
}

/** Published video testimonials for the site. A failed read hides the reels rather than breaking the page (and isn't cached). */
export async function getVideoTestimonials(): Promise<VideoTestimonial[]> {
  try { return await readPublished(); } catch (e) { console.error('video testimonials read failed', e); return []; }
}
