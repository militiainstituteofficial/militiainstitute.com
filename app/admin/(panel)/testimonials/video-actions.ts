'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { TESTIMONIALS_TAG } from '@/app/lib/testimonials';
import { readVideoTestimonials, writeVideoTestimonials } from '@/app/lib/videoTestimonials';
import { youtubeId } from '@/app/lib/youtube';
import { requireSection } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { DENIED, UUID, str } from '@/app/admin/(panel)/_data/action-utils';

export type VideoInput = { link: string; published: boolean };
type FieldErrors = Partial<Record<'link', string>>;
export type VideoResult = { ok: true } | { error: string; fieldErrors?: FieldErrors };

function done() {
  updateTag(TESTIMONIALS_TAG);
  revalidatePath('/admin/testimonials');
  return { ok: true } as const;
}

/** Creates (id = null) or updates a video testimonial. */
export async function saveVideoTestimonial(id: string | null, input: VideoInput): Promise<VideoResult> {
  const me = await requireSection('testimonials');
  if (!me) return DENIED;
  if ((id !== null && !UUID.test(id)) || !input || typeof input !== 'object') return { error: 'Could not save this video.' };
  const link = str(input.link), published = input.published === true;
  const videoId = youtubeId(link);
  if (!videoId) return { error: 'Fix the highlighted field.', fieldErrors: { link: link ? 'Paste a YouTube link, like youtube.com/shorts/… or youtu.be/…' : 'Paste the YouTube link.' } };

  try {
    const list = await readVideoTestimonials();
    const row = { id: id ?? crypto.randomUUID(), videoId, published };
    if (id) {
      const i = list.findIndex((v) => v.id === id);
      if (i < 0) return { error: 'This video no longer exists.' };
      list[i] = row;
    } else list.push(row);
    await writeVideoTestimonials(list);
    await logAudit(me, { action: id ? 'testimonial.edit' : 'testimonial.create', targetType: 'testimonial', targetId: row.id, targetLabel: `video ${videoId}`, details: { kind: 'video', published } });
  } catch (e) {
    console.error('video testimonial save failed', e);
    return { error: 'Could not save this video. Try again.' };
  }
  return done();
}

export async function deleteVideoTestimonial(id: string): Promise<VideoResult> {
  const me = await requireSection('testimonials');
  if (!me) return DENIED;
  if (!UUID.test(id)) return { error: 'Could not delete this video.' };
  try {
    const list = await readVideoTestimonials();
    const gone = list.find((v) => v.id === id);
    if (!gone) return done();
    await writeVideoTestimonials(list.filter((v) => v !== gone));
    await logAudit(me, { action: 'testimonial.delete', targetType: 'testimonial', targetId: id, targetLabel: `video ${gone.videoId}`, details: { kind: 'video' } });
  } catch (e) {
    console.error('video testimonial delete failed', e);
    return { error: 'Could not delete this video.' };
  }
  return done();
}

/** Moves one video up (-1) or down (1). */
export async function moveVideoTestimonial(id: string, dir: -1 | 1): Promise<VideoResult> {
  const me = await requireSection('testimonials');
  if (!me) return DENIED;
  if (!UUID.test(id) || (dir !== -1 && dir !== 1)) return { error: 'Could not move this video.' };
  try {
    const list = await readVideoTestimonials();
    const i = list.findIndex((v) => v.id === id), j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return { ok: true };
    [list[i], list[j]] = [list[j], list[i]];
    await writeVideoTestimonials(list);
    await logAudit(me, { action: 'testimonial.reorder', targetType: 'testimonial', targetId: id, targetLabel: `video ${list[j].videoId}`, details: { kind: 'video', to: j + 1 } });
  } catch (e) {
    console.error('video testimonial move failed', e);
    return { error: 'Could not move this video.' };
  }
  return done();
}
