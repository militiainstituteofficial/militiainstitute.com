'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { TESTIMONIAL_BUCKET, TESTIMONIALS_TAG } from '@/app/lib/testimonials';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';

export type TestimonialInput = { name: string; role: string; body: string; rating: number; featured: boolean; published: boolean; photo: string | null };
type FieldErrors = Partial<Record<'name' | 'role' | 'body' | 'rating' | 'photo', string>>;
export type TestimonialResult = { ok: true } | { error: string; fieldErrors?: FieldErrors };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const DENIED = { error: "You don't have permission." } as const;
const MAX_PHOTO = 512 * 1024;
/** WebP files start with "RIFF....WEBP"; the browser crops and converts every photo to WebP before sending. */
const isWebp = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP';

function done() {
  updateTag(TESTIMONIALS_TAG);
  revalidatePath('/admin/testimonials');
  return { ok: true } as const;
}

/**
 * Creates (id = null) or updates a testimonial. Featuring one un-features the others: only one navy card shows.
 * FormData: name, role, body, rating, featured/published ("true"/"false"), photo ("keep" | "remove" | "new"), file (when "new").
 */
export async function saveTestimonial(id: string | null, form: FormData): Promise<TestimonialResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if ((id !== null && !UUID.test(id)) || !(form instanceof FormData)) return { error: 'Could not save this testimonial.' };
  const name = str(form.get('name')), role = str(form.get('role')), body = str(form.get('body'));
  const rating = Number(form.get('rating'));
  const mode = str(form.get('photo')) || 'keep';
  if (!['keep', 'remove', 'new'].includes(mode)) return { error: 'Could not save this testimonial.' };
  const fieldErrors: FieldErrors = {};
  if (!name) fieldErrors.name = 'Enter a name.';
  else if (name.length > 80) fieldErrors.name = 'Use 80 characters or fewer.';
  if (role.length > 120) fieldErrors.role = 'Use 120 characters or fewer.';
  if (!body) fieldErrors.body = 'Enter what they said.';
  else if (body.length > 600) fieldErrors.body = 'Use 600 characters or fewer.';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) fieldErrors.rating = 'Choose 1 to 5 stars.';
  let bytes: Uint8Array | null = null;
  if (mode === 'new') {
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) fieldErrors.photo = 'Choose a photo.';
    else if (file.size > MAX_PHOTO) fieldErrors.photo = 'This photo is too large.';
    else {
      bytes = new Uint8Array(await file.arrayBuffer());
      if (!isWebp(bytes)) fieldErrors.photo = 'This file is not a supported image.';
    }
  }
  if (Object.keys(fieldErrors).length) return { error: 'Fix the highlighted fields.', fieldErrors };
  const featured = form.get('featured') === 'true', published = form.get('published') === 'true';

  const db = adminClient();
  const { data: old } = id ? await db.from('testimonials').select('photo_path').eq('id', id).maybeSingle() : { data: null };
  if (id && !old) return { error: 'This testimonial no longer exists.' };
  let photoPath: string | null = mode === 'remove' ? null : old?.photo_path ?? null;
  if (bytes) {
    photoPath = `${crypto.randomUUID()}.webp`;
    const { error } = await db.storage.from(TESTIMONIAL_BUCKET).upload(photoPath, bytes, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
    if (error) return { error: 'Could not upload the photo. Try again.' };
  }
  const dropNew = async () => { if (bytes && photoPath) await db.storage.from(TESTIMONIAL_BUCKET).remove([photoPath]); };

  if (featured) {
    const q = db.from('testimonials').update({ featured: false }).eq('featured', true);
    const { error } = await (id ? q.neq('id', id) : q);
    if (error) { await dropNew(); return { error: 'Could not save this testimonial.' }; }
  }
  const row = { name, role, body, rating, featured, published, photo_path: photoPath, updated_at: new Date().toISOString() };
  let saved: string;
  if (id) {
    const { data, error } = await db.from('testimonials').update(row).eq('id', id).select('id').maybeSingle();
    if (error || !data) { await dropNew(); return { error: data ? 'Could not save this testimonial.' : 'This testimonial no longer exists.' }; }
    saved = id;
  } else {
    const { data: last } = await db.from('testimonials').select('position').order('position', { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await db.from('testimonials').insert({ ...row, position: (last?.position ?? -1) + 1 }).select('id').single();
    if (error) { await dropNew(); return { error: 'Could not add this testimonial.' }; }
    saved = data.id;
  }
  // The replaced or removed photo is no longer used anywhere.
  if (old?.photo_path && old.photo_path !== photoPath) await db.storage.from(TESTIMONIAL_BUCKET).remove([old.photo_path]);
  await logAudit(me, { action: id ? 'testimonial.edit' : 'testimonial.create', targetType: 'testimonial', targetId: saved, targetLabel: name, details: { published, featured, ...(mode !== 'keep' ? { photo: mode === 'new' ? 'changed' : 'removed' } : {}) } });
  return done();
}

export async function deleteTestimonial(id: string): Promise<TestimonialResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if (!UUID.test(id)) return { error: 'Could not delete this testimonial.' };
  const db = adminClient();
  const { data, error } = await db.from('testimonials').delete().eq('id', id).select('name, photo_path').maybeSingle();
  if (error) return { error: 'Could not delete this testimonial.' };
  if (data?.photo_path) await db.storage.from(TESTIMONIAL_BUCKET).remove([data.photo_path]);
  if (data) await logAudit(me, { action: 'testimonial.delete', targetType: 'testimonial', targetId: id, targetLabel: data.name });
  return done();
}

/** Moves one testimonial up (-1) or down (1) and renumbers the list 0..n so positions never tie. */
export async function moveTestimonial(id: string, dir: -1 | 1): Promise<TestimonialResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if (!UUID.test(id) || (dir !== -1 && dir !== 1)) return { error: 'Could not move this testimonial.' };
  const db = adminClient();
  const { data: rows, error } = await db.from('testimonials').select('id, name').order('position').order('created_at');
  if (error || !rows) return { error: 'Could not move this testimonial.' };
  const i = rows.findIndex((r) => r.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return { ok: true };
  [rows[i], rows[j]] = [rows[j], rows[i]];
  // ponytail: one update per row; fine for a handful of testimonials, use an RPC if this grows to hundreds.
  const results = await Promise.all(rows.map((r, n) => db.from('testimonials').update({ position: n }).eq('id', r.id)));
  if (results.some((r) => r.error)) return { error: 'Could not move this testimonial.' };
  await logAudit(me, { action: 'testimonial.reorder', targetType: 'testimonial', targetId: id, targetLabel: rows[j].name, details: { to: j + 1 } });
  return done();
}
