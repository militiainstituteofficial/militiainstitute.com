'use client';

import { useId, useState, useTransition, type FormEvent } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, CARD_HEAD, FOCUS, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import { Req, RequiredNote, fieldErrors, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import Switch from '@/app/admin/(panel)/_components/ui/Switch';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import type { VideoTestimonial } from '@/app/lib/videoTestimonials';
import { deleteVideoTestimonial, moveVideoTestimonial, saveVideoTestimonial, type VideoInput } from '@/app/admin/(panel)/testimonials/video-actions';
import { useDragSort } from '@/app/admin/(panel)/testimonials/useDragSort';

type Errors = Partial<Record<'link', string>>;

const ICON_BTN = `grid size-11 place-items-center rounded-btn border border-line bg-white text-ink transition-colors hover:border-blue hover:text-blue-deep disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`;
const EMPTY: VideoInput = { link: '', published: true };
const watchUrl = (id: string) => `https://youtu.be/${id}`;

/** Video testimonials: a separate kind (a YouTube Short or video), shown as reels on the home and testimonials pages. */
export default function VideoManager({ rows, failed }: { rows: VideoTestimonial[]; failed: boolean }) {
  const canEdit = useCanEdit('testimonials');
  const [adding, setAdding] = useState(false);
  const shown = rows.filter((r) => r.published).length;
  const { list, over, dragProps } = useDragSort(rows, async (r, to) => {
    try {
      const res = await moveVideoTestimonial(r.id, to);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `Moved the video to position ${to + 1}` });
    } catch {
      sileo.error({ title: 'Could not move the video. Check your connection and try again.' });
    }
  });

  return (
    <section aria-labelledby="videos-h" className="space-y-5">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="videos-h" className="text-base font-semibold text-ink">Video testimonials</h2>
          <p className="mt-1 text-sm text-body">
            {shown} of {rows.length} shown. Paste a student&rsquo;s YouTube Short or video; it plays as a reel on the home and testimonials pages in this order. To reorder, drag a card by its handle or use the arrows. Optional: with none shown, the reels are hidden.
          </p>
        </div>
        {canEdit && !adding && !failed && <button type="button" onClick={() => setAdding(true)} className={`${BTN_PRIMARY} w-full sm:w-auto`}>Add video</button>}
      </div>

      {adding && (
        <div className={`${CARD} p-4 sm:p-6`}>
          <h3 className="text-base font-semibold text-ink">New video testimonial</h3>
          <EditForm id={null} initial={EMPTY} onDone={() => setAdding(false)} />
        </div>
      )}

      {failed ? (
        <EmptyState art="error" title="Could not load the videos" hint="Reload the page to try again." />
      ) : rows.length === 0 && !adding ? (
        <EmptyState art="quote" title="No video testimonials yet" hint="Add a student's YouTube Short to show it as a reel on the site." />
      ) : (
        <ol className="space-y-4">
          {list.map((r, i) => <Item key={r.id} row={r} label={`Video ${i + 1}`} index={i} count={list.length} canEdit={canEdit} drag={dragProps(i)} over={over === i} />)}
        </ol>
      )}
    </section>
  );
}

function Item({ row, label, index, count, canEdit, drag, over }: { row: VideoTestimonial; label: string; index: number; count: number; canEdit: boolean; drag: object; over: boolean }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const id = useId();

  const move = (dir: -1 | 1) => start(async () => {
    try {
      const res = await moveVideoTestimonial(row.id, index + dir);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `Moved ${label} ${dir < 0 ? 'up' : 'down'}` });
    } catch {
      sileo.error({ title: 'Could not move the video. Check your connection and try again.' });
    }
  });
  const remove = async () => {
    const res = await deleteVideoTestimonial(row.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'Video deleted' });
  };

  return (
    <li {...(canEdit && !editing ? drag : {})} className={`${CARD} p-4 sm:p-6 ${pending ? 'opacity-60' : ''} ${canEdit && !editing ? 'group cursor-grab transition-shadow hover:border-blue/40 hover:shadow-md active:cursor-grabbing' : ''} ${over ? 'ring-2 ring-blue' : ''}`} aria-labelledby={`${id}-h`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 items-start gap-4">
        {canEdit && !editing && (
          <span title="Drag to reorder" className="flex shrink-0 flex-col items-center gap-1 self-stretch rounded-btn px-1 pt-2.5 text-body/70 group-hover:text-blue pointer-coarse:hidden">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="currentColor"><circle cx="9" cy="6" r="1.6" /><circle cx="15" cy="6" r="1.6" /><circle cx="9" cy="12" r="1.6" /><circle cx="15" cy="12" r="1.6" /><circle cx="9" cy="18" r="1.6" /><circle cx="15" cy="18" r="1.6" /></svg>
            <span className="text-[11px] font-medium uppercase tracking-wide">Drag</span>
          </span>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail from YouTube */}
        <img src={`https://i.ytimg.com/vi/${row.videoId}/hqdefault.jpg`} alt="" className="h-20 w-[45px] shrink-0 rounded-card bg-mist object-cover" />
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-h`} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base font-semibold text-ink">
            {label}
            {!row.published && <StatusTag tone="neutral">Hidden</StatusTag>}
          </h3>
          {!editing && <a href={watchUrl(row.videoId)} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-block text-sm font-medium text-blue-deep underline ${FOCUS}`}>Watch on YouTube</a>}
        </div>
        </div>
        {canEdit && !editing && (
          <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end max-sm:[&>button]:flex-1">
            <button type="button" onClick={() => move(-1)} disabled={pending || index === 0} aria-label={`Move ${label} up`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => move(1)} disabled={pending || index === count - 1} aria-label={`Move ${label} down`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${label}`} className={BTN_SECONDARY}>Edit</button>
            <ConfirmDelete name={label} what="video" onConfirm={remove} disabled={pending} />
          </div>
        )}
      </div>
      {editing && <EditForm id={row.id} initial={{ link: watchUrl(row.videoId), published: row.published }} onDone={() => setEditing(false)} />}
    </li>
  );
}

function EditForm({ id, initial, onDone }: { id: string | null; initial: VideoInput; onDone: () => void }) {
  const uid = useId();
  const [v, setV] = useState<VideoInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, start] = useTransition();
  const set = (p: Partial<VideoInput>) => setV((o) => ({ ...o, ...p }));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!v.link.trim()) {
      setErrors({ link: 'Paste the YouTube link.' });
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    setErrors({});
    start(async () => {
      try {
        const res = await saveVideoTestimonial(id, v);
        if ('error' in res) {
          setErrors(res.fieldErrors ?? {});
          sileo.error({ title: res.error });
          focusFirstInvalid(form);
          return;
        }
        sileo.success({ title: id ? 'Video saved' : 'Video added' });
        onDone();
      } catch {
        sileo.error({ title: 'Could not save the video. Check your connection and try again.' });
      }
    });
  }

  const { err, a11y } = fieldErrors(uid, errors);

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 border-t border-line pt-4">
      <RequiredNote />
      <div>
        <label htmlFor={`${uid}-l`} className={LABEL}>YouTube link<Req /></label>
        <p id={`${uid}-lh`} className="mb-2 text-sm text-body">A YouTube Shorts or video link. Shorts fill the reel best.</p>
        <input id={`${uid}-l`} type="text" inputMode="url" autoComplete="off" required maxLength={300} autoFocus value={v.link} placeholder="https://youtube.com/shorts/…" disabled={pending} onChange={(e) => set({ link: e.target.value })} {...a11y('link')} aria-describedby={errors.link ? `${uid}-lh ${uid}-link-e` : `${uid}-lh`} className={INPUT} />
        {err('link')}
      </div>
      <Switch checked={v.published} disabled={pending} onChange={(published) => set({ published })} label="Show on site" />
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={pending} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? 'Saving…' : id ? 'Save changes' : 'Add video'}</button>
        <button type="button" disabled={pending} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}
