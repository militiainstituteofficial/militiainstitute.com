'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { GALLERY_BUCKET, GALLERY_TAG } from '@/app/lib/gallery';
import { requireSection } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { DENIED, UUID, isWebp, str } from '@/app/admin/(panel)/_data/action-utils';
import { MAX_PHOTO_BYTES } from '@/app/admin/(panel)/_data/constants';
import { cleanPhotoIds, validateGallery, type GalleryField } from '@/app/admin/(panel)/_data/gallery';

export type GalleryResult = { ok: true } | { error: string; fieldErrors?: Partial<Record<GalleryField, string>> };

function done() {
  updateTag(GALLERY_TAG);
  revalidatePath('/admin/gallery');
  return { ok: true } as const;
}

/**
 * Creates (id = null) or updates a photo. The image itself cannot be changed on edit: delete and add again.
 * FormData: caption, alt, category, published ("true"/"false"), and for a new photo file (WebP) + width + height (px).
 */
export async function saveGalleryPhoto(id: string | null, form: FormData): Promise<GalleryResult> {
  const me = await requireSection('gallery');
  if (!me) return DENIED;
  if ((id !== null && !UUID.test(id)) || !(form instanceof FormData)) return { error: 'Could not save this photo.' };
  const caption = str(form.get('caption')), alt = str(form.get('alt')), category = str(form.get('category'));
  const published = form.get('published') === 'true';
  const fieldErrors = validateGallery({ caption, alt, category, width: Number(form.get('width')), height: Number(form.get('height')) }, id === null);
  let bytes: Uint8Array | null = null;
  if (id === null && !fieldErrors.photo) {
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) fieldErrors.photo = 'Choose a photo.';
    else if (file.size > MAX_PHOTO_BYTES) fieldErrors.photo = 'This photo is too large. Use one under 2 MB.';
    else {
      bytes = new Uint8Array(await file.arrayBuffer());
      if (!isWebp(bytes)) fieldErrors.photo = 'This file is not a supported image.';
    }
  }
  if (Object.keys(fieldErrors).length) return { error: 'Fix the highlighted fields.', fieldErrors };

  const db = adminClient();
  const label = caption || alt;
  if (id) {
    const { data, error } = await db.from('gallery_photos').update({ caption, alt, category, published, updated_at: new Date().toISOString() }).eq('id', id).select('id').maybeSingle();
    if (error || !data) return { error: data ? 'Could not save this photo.' : 'This photo no longer exists.' };
    await logAudit(me, { action: 'gallery.edit', targetType: 'gallery', targetId: id, targetLabel: label, details: { published, category } });
    return done();
  }

  const path = `${crypto.randomUUID()}.webp`;
  const { error: upErr } = await db.storage.from(GALLERY_BUCKET).upload(path, bytes!, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
  if (upErr) return { error: 'Could not upload the photo. Try again.' };
  const { data: last } = await db.from('gallery_photos').select('position').order('position', { ascending: false }).limit(1).maybeSingle();
  const { data, error } = await db.from('gallery_photos')
    .insert({ path, caption, alt, category, published, width: Number(form.get('width')), height: Number(form.get('height')), position: (last?.position ?? -1) + 1 })
    .select('id').single();
  if (error) { await db.storage.from(GALLERY_BUCKET).remove([path]); return { error: 'Could not add this photo.' }; }
  await logAudit(me, { action: 'gallery.create', targetType: 'gallery', targetId: data.id, targetLabel: label, details: { published, category } });
  return done();
}

export async function deleteGalleryPhoto(id: string): Promise<GalleryResult> {
  const me = await requireSection('gallery');
  if (!me) return DENIED;
  if (!UUID.test(id)) return { error: 'Could not delete this photo.' };
  const db = adminClient();
  const { data, error } = await db.from('gallery_photos').delete().eq('id', id).select('path, caption, alt').maybeSingle();
  if (error) return { error: 'Could not delete this photo.' };
  if (data) {
    await db.storage.from(GALLERY_BUCKET).remove([data.path]);
    await logAudit(me, { action: 'gallery.delete', targetType: 'gallery', targetId: id, targetLabel: data.caption || data.alt });
  }
  return done();
}

/** Deletes several photos at once: one DB delete, one storage remove, one audit entry per photo. */
export async function deleteGalleryPhotos(ids: string[]): Promise<GalleryResult> {
  const me = await requireSection('gallery');
  if (!me) return DENIED;
  const clean = cleanPhotoIds(ids);
  if (!clean) return { error: 'Could not delete these photos.' };
  const db = adminClient();
  const { data, error } = await db.from('gallery_photos').delete().in('id', clean).select('id, path, caption, alt');
  if (error) return { error: 'Could not delete these photos.' };
  if (data?.length) {
    await db.storage.from(GALLERY_BUCKET).remove(data.map((r) => r.path));
    await Promise.all(data.map((r) => logAudit(me, { action: 'gallery.delete', targetType: 'gallery', targetId: r.id, targetLabel: r.caption || r.alt })));
  }
  return done();
}

/** Moves one photo up (-1) or down (1) and renumbers the list 0..n so positions never tie. */
export async function moveGalleryPhoto(id: string, dir: -1 | 1): Promise<GalleryResult> {
  const me = await requireSection('gallery');
  if (!me) return DENIED;
  if (!UUID.test(id) || (dir !== -1 && dir !== 1)) return { error: 'Could not move this photo.' };
  const db = adminClient();
  const { data: rows, error } = await db.from('gallery_photos').select('id, caption, alt').order('position').order('created_at');
  if (error || !rows) return { error: 'Could not move this photo.' };
  const i = rows.findIndex((r) => r.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return { ok: true };
  [rows[i], rows[j]] = [rows[j], rows[i]];
  // shortcut: one update per row; fine for a few dozen photos, use an RPC if the gallery grows to hundreds.
  const results = await Promise.all(rows.map((r, n) => db.from('gallery_photos').update({ position: n }).eq('id', r.id)));
  if (results.some((r) => r.error)) return { error: 'Could not move this photo.' };
  await logAudit(me, { action: 'gallery.reorder', targetType: 'gallery', targetId: id, targetLabel: rows[j].caption || rows[j].alt, details: { to: j + 1 } });
  return done();
}
