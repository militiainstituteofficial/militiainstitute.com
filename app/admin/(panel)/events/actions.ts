'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { adminClient } from '@/app/lib/supabase/admin';
import { EVENT_PHOTO_BUCKET, EVENT_TYPES, EVENTS_TAG, typeSlug, youtubeEmbed, type EventType } from '@/app/events/data';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';

type FieldErrors = Partial<Record<'title' | 'type' | 'date' | 'start' | 'end' | 'fee' | 'summary' | 'photos' | 'videos', string>>;
export type EventResult = { ok: true } | { error: string; fieldErrors?: FieldErrors };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_PHOTOS = 4, MAX_VIDEOS = 4;
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const DENIED = { error: "You don't have permission." } as const;
const MAX_PHOTO = 2 * 1024 * 1024;
/** WebP files start with "RIFF....WEBP"; the browser converts every photo to WebP before sending. */
const isWebp = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP';
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function done() {
  updateTag(EVENTS_TAG);
  revalidatePath('/admin/events');
  return { ok: true } as const;
}

/** "Chip repair workshop" on 2026-12-12 → "chip-repair-workshop-2026-12-12". */
const makeSlug = (title: string, date: string) => `${title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100) || 'event'}-${date}`;

/**
 * Creates (id = null) or updates an event (upcoming or past: the date decides where it shows).
 * FormData: title, type, date (YYYY-MM-DD), start / end (HH:MM, optional), fee, summary, videos (one YouTube link per line),
 * keep (repeated: saved photo paths to keep, in order), file (repeated: new WebP photos, added after the kept ones).
 */
export async function saveEvent(id: string | null, form: FormData): Promise<EventResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if ((id !== null && !UUID.test(id)) || !(form instanceof FormData)) return { error: 'Could not save this event.' };
  const title = str(form.get('title')), date = str(form.get('date')), summary = str(form.get('summary'));
  const type = str(form.get('type')) as EventType, start = str(form.get('start')), end = str(form.get('end')), fee = str(form.get('fee'));
  const videos = str(form.get('videos')).split(/\s*\n\s*/).filter(Boolean);
  const keep = form.getAll('keep').map(str);
  const files = form.getAll('file');

  const fieldErrors: FieldErrors = {};
  if (!title) fieldErrors.title = 'Enter a title.';
  else if (title.length > 120) fieldErrors.title = 'Use 120 characters or fewer.';
  if (!EVENT_TYPES.includes(type)) fieldErrors.type = 'Choose a type.';
  if (!DATE.test(date) || Number.isNaN(Date.parse(date))) fieldErrors.date = 'Choose a date.';
  if (start && !TIME.test(start)) fieldErrors.start = 'Enter a start time.';
  else if (!start && date >= today()) fieldErrors.start = 'Upcoming events need a start time.';
  if (end && (!TIME.test(end) || !start || end <= start)) fieldErrors.end = 'End time must be after the start time.';
  if (fee.length > 60) fieldErrors.fee = 'Use 60 characters or fewer.';
  if (summary.length > 600) fieldErrors.summary = 'Use 600 characters or fewer.';
  if (videos.length > MAX_VIDEOS) fieldErrors.videos = `Add up to ${MAX_VIDEOS} videos.`;
  else if (videos.some((v) => v.length > 300 || !youtubeEmbed(v))) fieldErrors.videos = 'Each line must be a YouTube video link.';
  const uploads: Uint8Array[] = [];
  if (keep.length + files.length > MAX_PHOTOS) fieldErrors.photos = `Add up to ${MAX_PHOTOS} photos.`;
  else for (const f of files) {
    if (!(f instanceof File) || f.size === 0 || f.size > MAX_PHOTO) { fieldErrors.photos = 'One of the photos is too large.'; break; }
    const b = new Uint8Array(await f.arrayBuffer());
    if (!isWebp(b)) { fieldErrors.photos = 'One of the files is not a supported image.'; break; }
    uploads.push(b);
  }
  if (Object.keys(fieldErrors).length) return { error: 'Fix the highlighted fields.', fieldErrors };

  const db = adminClient();
  const { data: old } = id ? await db.from('event_listings').select('photos').eq('id', id).maybeSingle() : { data: null };
  if (id && !old) return { error: 'This event no longer exists.' };
  const oldPhotos: string[] = old?.photos ?? [];
  // Only photos this event already owns can be kept; anything else in `keep` is ignored.
  const kept = keep.filter((p) => oldPhotos.includes(p));

  const added: string[] = [];
  const dropNew = async () => { if (added.length) await db.storage.from(EVENT_PHOTO_BUCKET).remove(added); };
  for (const b of uploads) {
    const path = `${crypto.randomUUID()}.webp`;
    const { error } = await db.storage.from(EVENT_PHOTO_BUCKET).upload(path, b, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
    if (error) { await dropNew(); return { error: 'Could not upload the photos. Try again.' }; }
    added.push(path);
  }

  const row = { title, type, event_date: date, start_time: start || null, end_time: end || null, fee_label: fee || 'Free', summary, photos: [...kept, ...added], videos, updated_at: new Date().toISOString() };
  let saved: string;
  if (id) {
    const { data, error } = await db.from('event_listings').update(row).eq('id', id).select('id').maybeSingle();
    if (error || !data) { await dropNew(); return { error: data ? 'Could not save this event.' : 'This event no longer exists.' }; }
    saved = id;
  } else {
    // The slug is set once, so links to the event page keep working after edits. A clash gets a short suffix.
    let slug = makeSlug(title, date);
    const { data: clash } = await db.from('event_listings').select('id').eq('slug', slug).maybeSingle();
    if (clash) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
    const { data, error } = await db.from('event_listings').insert({ ...row, slug }).select('id').single();
    if (error) { await dropNew(); return { error: 'Could not add this event.' }; }
    saved = data.id;
  }
  // Photos removed in this edit are no longer used anywhere.
  const gone = oldPhotos.filter((p) => !kept.includes(p));
  if (gone.length) await db.storage.from(EVENT_PHOTO_BUCKET).remove(gone);
  await logAudit(me, { action: id ? 'event.edit' : 'event.create', targetType: 'event', targetId: saved, targetLabel: title, details: { type: typeSlug(type), date, photos: row.photos.length, videos: videos.length } });
  return done();
}

export async function deleteEvent(id: string): Promise<EventResult> {
  const me = await requireAdmin();
  if (!me) return DENIED;
  if (!UUID.test(id)) return { error: 'Could not delete this event.' };
  const db = adminClient();
  const { data, error } = await db.from('event_listings').delete().eq('id', id).select('title, photos').maybeSingle();
  if (error) return { error: 'Could not delete this event.' };
  if (data?.photos.length) await db.storage.from(EVENT_PHOTO_BUCKET).remove(data.photos);
  if (data) await logAudit(me, { action: 'event.delete', targetType: 'event', targetId: id, targetLabel: data.title });
  return done();
}
