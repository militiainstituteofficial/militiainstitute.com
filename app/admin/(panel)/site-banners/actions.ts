'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { BANNER_DEFAULTS, BANNER_IDS, BANNERS_TAG, HAS_ICON, HAS_PHOTO, PHOTO_BUCKET, isBannerIcon, type BannerId } from '@/app/lib/banners';
import { adminClient } from '@/app/lib/supabase/admin';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';

type FieldErrors = { title?: string; body?: string; icon?: string; startsOn?: string; endsOn?: string; photo?: string; alt?: string };
export type BannerResult = { ok: true } | { error: string; fieldErrors?: FieldErrors };

const MAX_PHOTO = 2 * 1024 * 1024;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (v: string) => DAY.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const num = (v: unknown, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 100) / 100 : null;
};
/** WebP files start with "RIFF....WEBP"; the browser converts every upload to WebP before sending. */
const isWebp = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP';

/**
 * Saves one banner. FormData fields: enabled ("true"/"false"), title, body, icon, startsOn, endsOn,
 * and for photo banners: photo ("keep" | "default" | "new"), file (when "new"), x, y, zoom, alt.
 */
export async function saveBanner(id: string, form: FormData): Promise<BannerResult> {
  const me = await requireAdmin();
  if (!me) return { error: "You don't have permission." };
  if (!BANNER_IDS.includes(id as BannerId) || !(form instanceof FormData)) return { error: 'Could not save this banner.' };
  const bid = id as BannerId;

  const enabled = form.get('enabled');
  if (enabled !== 'true' && enabled !== 'false') return { error: 'Could not save this banner.' };
  const title = str(form.get('title'));
  const body = str(form.get('body'));
  const startsOn = str(form.get('startsOn'));
  const endsOn = str(form.get('endsOn'));
  const fieldErrors: FieldErrors = {};
  if (title.length > 120) fieldErrors.title = 'Use 120 characters or fewer.';
  if (body.length > 300) fieldErrors.body = 'Use 300 characters or fewer.';
  const icon = HAS_ICON.includes(bid) ? form.get('icon') : 'cap';
  if (!isBannerIcon(icon)) fieldErrors.icon = 'Choose an icon.';
  if (!isDay(startsOn)) fieldErrors.startsOn = 'Enter a start date.';
  if (endsOn && !isDay(endsOn)) fieldErrors.endsOn = 'Enter a valid date, or leave it empty.';
  else if (endsOn && isDay(startsOn) && endsOn < startsOn) fieldErrors.endsOn = 'The end date must be on or after the start date.';

  // Photo: keep the current one, go back to the built-in one, or upload a new one. Crop is x/y/zoom.
  const mode = HAS_PHOTO.includes(bid) ? str(form.get('photo')) : 'keep';
  if (!['keep', 'default', 'new'].includes(mode)) return { error: 'Could not save this banner.' };
  const x = num(form.get('x') ?? 50, 0, 100);
  const y = num(form.get('y') ?? 50, 0, 100);
  const zoom = num(form.get('zoom') ?? 1, 1, 3);
  const alt = str(form.get('alt'));
  if (x === null || y === null || zoom === null) fieldErrors.photo = 'Could not read the crop. Try again.';
  if (alt.length > 200) fieldErrors.alt = 'Use 200 characters or fewer.';
  let bytes: Uint8Array | null = null;
  if (mode === 'new') {
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0) fieldErrors.photo = 'Choose a photo.';
    else if (file.size > MAX_PHOTO) fieldErrors.photo = 'This photo is too large. Use one under 2 MB.';
    else {
      bytes = new Uint8Array(await file.arrayBuffer());
      if (!isWebp(bytes)) fieldErrors.photo = 'This file is not a supported image.';
    }
  }
  if (Object.keys(fieldErrors).length) return { error: 'Fix the highlighted fields.', fieldErrors };

  const db = adminClient();
  const { data: old } = await db.from('banners').select('enabled, title, body, icon, starts_on, ends_on, image_path, image_x, image_y, image_zoom, image_alt').eq('id', id).maybeSingle();
  if (!old) return { error: 'This banner no longer exists.' };

  // The welcome popup's photo is meaningful, so a custom one needs a description.
  const hasPhoto = mode === 'new' || (mode === 'keep' && !!old.image_path);
  if (bid === 'welcome-popup' && hasPhoto && !alt) return { error: 'Fix the highlighted fields.', fieldErrors: { alt: 'Describe the photo for people who cannot see it.' } };

  let imagePath: string | null = mode === 'default' ? null : old.image_path;
  if (bytes) {
    imagePath = `${id}/${crypto.randomUUID()}.webp`;
    const { error } = await db.storage.from(PHOTO_BUCKET).upload(imagePath, bytes, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
    if (error) return { error: 'Could not upload the photo. Try again.' };
  }

  const next = {
    enabled: enabled === 'true', title: title || null, body: body || null, icon: icon === 'cap' ? null : icon, starts_on: startsOn, ends_on: endsOn || null,
    ...(HAS_PHOTO.includes(bid) ? { image_path: imagePath, image_x: imagePath ? x! : 50, image_y: imagePath ? y! : 50, image_zoom: imagePath ? zoom! : 1, image_alt: imagePath ? alt || null : null } : {}),
  };
  const { error } = await db.from('banners').update(next).eq('id', id);
  if (error) {
    if (bytes && imagePath) await db.storage.from(PHOTO_BUCKET).remove([imagePath]);
    return { error: 'Could not save this banner.' };
  }
  // The replaced photo is no longer used anywhere: remove it so storage doesn't fill with old uploads.
  if (old.image_path && old.image_path !== imagePath) await db.storage.from(PHOTO_BUCKET).remove([old.image_path]);

  const same = (a: unknown, b: unknown) => (typeof b === 'number' ? Number(a) === b : (a ?? null) === b);
  const fields = (Object.keys(next) as (keyof typeof next)[]).filter((k) => !same(old[k as keyof typeof old], next[k]));
  if (fields.length) {
    await logAudit(me, {
      action: 'banner.edit', targetType: 'banner', targetId: id, targetLabel: BANNER_DEFAULTS[bid].name,
      details: fields.includes('enabled') ? { enabled: next.enabled, fields } : { fields },
    });
  }
  updateTag(BANNERS_TAG);
  revalidatePath('/admin/site-banners');
  return { ok: true };
}

/** Quick on/off from the banner card, without opening the edit form. */
export async function setBannerEnabled(id: string, enabled: boolean): Promise<BannerResult> {
  const me = await requireAdmin();
  if (!me) return { error: "You don't have permission." };
  if (!BANNER_IDS.includes(id as BannerId) || typeof enabled !== 'boolean') return { error: 'Could not update this banner.' };
  const { data, error } = await adminClient().from('banners').update({ enabled }).eq('id', id).select('id');
  if (error || !data?.length) return { error: 'Could not update this banner.' };
  await logAudit(me, { action: 'banner.edit', targetType: 'banner', targetId: id, targetLabel: BANNER_DEFAULTS[id as BannerId].name, details: { enabled, fields: ['enabled'] } });
  updateTag(BANNERS_TAG);
  revalidatePath('/admin/site-banners');
  return { ok: true };
}
