'use client';

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, CARD_HEAD, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import { Req, RequiredNote, fieldErrors, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import { toWebp } from '@/app/admin/(panel)/_components/image';
import { istToday } from '@/app/admin/(panel)/_data/range';
import { deleteEvent, saveEvent } from '@/app/admin/(panel)/events/actions';
import { EVENT_TYPES, type EventType } from '@/app/events/types';
import Select from '@/app/admin/(panel)/_components/ui/Select';
import DatePicker from '@/app/admin/(panel)/_components/ui/DatePicker';

/** date "YYYY-MM-DD", start/end "HH:MM" or "". photos: saved storage paths with their public URLs. */
export type EventRow = { id: string; slug: string; title: string; type: EventType; date: string; start: string; end: string; fee: string; summary: string; photos: { path: string; url: string }[]; videos: string[] };
type Errors = Partial<Record<'title' | 'type' | 'date' | 'start' | 'end' | 'fee' | 'summary' | 'photos' | 'videos', string>>;
/** A photo in the form: saved (path) or newly picked (blob). */
type Photo = { key: string; url: string; path?: string; blob?: Blob };

const MAX = 4;
const EMPTY: EventRow = { id: '', slug: '', title: '', type: 'Workshop', date: '', start: '', end: '', fee: 'Free', summary: '', photos: [], videos: [] };
const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

const COPY = {
  upcoming: { h: 'Upcoming events', p: 'Shown on the events page, soonest first; the first one is the large featured card. An event moves to Past by itself once it has started.', add: 'Add event', empty: 'No upcoming events', hint: 'The events page says no events are scheduled until you add one.' },
  past: { h: 'Past events', p: `Shown on the events page, newest first. Each can have up to ${MAX} photos and ${MAX} YouTube videos.`, add: 'Add past event', empty: 'No past events yet', hint: 'The past events section is hidden on the events page until you add one.' },
};

export default function EventManager({ rows, tab }: { rows: EventRow[]; tab: 'upcoming' | 'past' }) {
  const canEdit = useCanEdit('events');
  const [adding, setAdding] = useState(false);
  const c = COPY[tab];
  return (
    <section aria-labelledby="ev-h" className="space-y-5">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="ev-h" className="text-base font-semibold text-ink">{c.h}</h2>
          <p className="mt-1 text-sm text-body">{c.p} Changes go live as soon as you save.</p>
        </div>
        {canEdit && !adding && <button type="button" onClick={() => setAdding(true)} className={`${BTN_PRIMARY} w-full sm:w-auto`}>{c.add}</button>}
      </div>
      {adding && (
        <div className={`${CARD} p-4 sm:p-6`}>
          <h3 className="text-base font-semibold text-ink">New event</h3>
          <EditForm initial={EMPTY} onDone={() => setAdding(false)} />
        </div>
      )}
      {rows.length === 0 && !adding ? (
        <EmptyState art="calendar" title={c.empty} hint={c.hint} />
      ) : (
        <ul className="space-y-4">{rows.map((r) => <Item key={r.id} row={r} canEdit={canEdit} />)}</ul>
      )}
    </section>
  );
}

function Item({ row, canEdit }: { row: EventRow; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const id = useId();
  const remove = async () => {
    const res = await deleteEvent(row.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'Event deleted' });
  };
  return (
    <li className={`${CARD} p-4 sm:p-6`} aria-labelledby={`${id}-h`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-h`} className="break-words text-base font-semibold text-ink">{row.title}</h3>
          <p className="text-sm text-body">{row.type} · {fmtDate(row.date)}{row.start && ` · ${row.start}${row.end ? `–${row.end}` : ''}`} · {row.photos.length} {row.photos.length === 1 ? 'photo' : 'photos'} · {row.videos.length} {row.videos.length === 1 ? 'video' : 'videos'}</p>
          {!editing && row.photos.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnails */}
              {row.photos.map((p) => <img key={p.path} src={p.url} alt="" className="size-16 rounded-btn object-cover" />)}
            </div>
          )}
        </div>
        {canEdit && !editing && (
          <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end max-sm:[&>a]:flex-1 max-sm:[&>button]:flex-1">
            <a href={`/events/${row.slug}`} target="_blank" rel="noopener" className={BTN_SECONDARY}>View</a>
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${row.title}`} className={BTN_SECONDARY}>Edit</button>
            <ConfirmDelete name={row.title} what="event" onConfirm={remove} />
          </div>
        )}
      </div>
      {editing && <EditForm initial={row} onDone={() => setEditing(false)} />}
    </li>
  );
}

function EditForm({ initial, onDone }: { initial: EventRow; onDone: () => void }) {
  const uid = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(initial.title);
  const [type, setType] = useState<EventType>(initial.type);
  const [date, setDate] = useState(initial.date);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [fee, setFee] = useState(initial.fee);
  const [summary, setSummary] = useState(initial.summary);
  const [videos, setVideos] = useState(initial.videos.join('\n'));
  const [photos, setPhotos] = useState<Photo[]>(initial.photos.map((p) => ({ key: p.path, url: p.url, path: p.path })));
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, startSave] = useTransition();
  const off = pending || busy;

  // Free local preview URLs when the form closes.
  const latest = useRef(photos);
  latest.current = photos;
  useEffect(() => () => latest.current.forEach((p) => p.blob && URL.revokeObjectURL(p.url)), []);

  async function pick(list: FileList | null) {
    const files = [...(list ?? [])].slice(0, MAX - photos.length);
    if (fileInput.current) fileInput.current.value = '';
    if (!files.length) return;
    setBusy(true);
    setErrors((e) => ({ ...e, photos: undefined }));
    try {
      const out: Photo[] = [];
      for (const f of files) {
        if (!f.type.startsWith('image/')) throw new Error('Choose photo files (JPG, PNG or WebP).');
        const { blob } = await toWebp(f);
        out.push({ key: crypto.randomUUID(), url: URL.createObjectURL(blob), blob });
      }
      setPhotos((p) => [...p, ...out]);
    } catch (e) {
      const msg = e instanceof Error && /^(This|Choose)/.test(e.message) ? e.message : 'A file could not be opened as a photo.';
      setErrors((x) => ({ ...x, photos: msg }));
      sileo.error({ title: msg });
    } finally {
      setBusy(false);
    }
  }
  const drop = (p: Photo) => { if (p.blob) URL.revokeObjectURL(p.url); setPhotos((all) => all.filter((x) => x !== p)); };

  // Same rules as saveEvent: upcoming events (today or later) need a start time, and an end time needs a start before it.
  const upcoming = !!date && date >= istToday();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: Errors = {};
    if (!title.trim()) next.title = 'Enter a title.';
    if (!date) next.date = 'Choose a date.';
    if (!start && upcoming) next.start = 'Upcoming events need a start time.';
    if (end && (!start || end <= start)) next.end = 'End time must be after the start time.';
    setErrors(next);
    if (Object.keys(next).length) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    startSave(async () => {
      const f = new FormData();
      f.set('title', title); f.set('type', type); f.set('date', date); f.set('start', start); f.set('end', end); f.set('fee', fee); f.set('summary', summary); f.set('videos', videos);
      for (const p of photos) p.path ? f.append('keep', p.path) : f.append('file', p.blob!, 'photo.webp');
      try {
        const res = await saveEvent(initial.id || null, f);
        if ('error' in res) { setErrors(res.fieldErrors ?? {}); sileo.error({ title: res.error }); focusFirstInvalid(form); return; }
        sileo.success({ title: initial.id ? 'Event saved' : 'Event added' });
        onDone();
      } catch {
        sileo.error({ title: 'Could not save the event. Check your connection and try again.' });
      }
    });
  }

  const { err, a11y } = fieldErrors(uid, errors);

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 border-t border-line pt-4">
      <RequiredNote />
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <label htmlFor={`${uid}-t`} className={LABEL}>Title<Req /></label>
          <input id={`${uid}-t`} type="text" required maxLength={120} autoFocus value={title} disabled={off} onChange={(e) => setTitle(e.target.value)} {...a11y('title')} className={INPUT} />
          {err('title')}
        </div>
        <div>
          <label htmlFor={`${uid}-ty`} className={LABEL}>Type<Req /></label>
          <Select id={`${uid}-ty`} value={type} disabled={off} onChange={(v) => setType(v as EventType)} options={EVENT_TYPES.map((t) => ({ value: t, label: t }))} {...a11y('type')} className={INPUT} />
          {err('type')}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={`${uid}-d`} className={LABEL}>Date<Req /></label>
          <DatePicker id={`${uid}-d`} required value={date} disabled={off} onChange={setDate} {...a11y('date')} className={`${INPUT} tabular-nums`} />
          {err('date')}
        </div>
        <div>
          <label htmlFor={`${uid}-st`} className={LABEL}>Start time{upcoming && <Req />} <span className="font-normal text-body">(IST{upcoming ? '' : ', optional'})</span></label>
          <input id={`${uid}-st`} type="time" required={upcoming} value={start} disabled={off} onChange={(e) => setStart(e.target.value)} {...a11y('start')} className={`${INPUT} tabular-nums`} />
          {err('start')}
        </div>
        <div>
          <label htmlFor={`${uid}-en`} className={LABEL}>End time <span className="font-normal text-body">(optional)</span></label>
          <input id={`${uid}-en`} type="time" value={end} disabled={off} onChange={(e) => setEnd(e.target.value)} {...a11y('end')} className={`${INPUT} tabular-nums`} />
          {err('end')}
        </div>
        <div>
          <label htmlFor={`${uid}-f`} className={LABEL}>Fee</label>
          <input id={`${uid}-f`} type="text" maxLength={60} value={fee} placeholder="Free or ₹499" disabled={off} onChange={(e) => setFee(e.target.value)} {...a11y('fee')} className={INPUT} />
          {err('fee')}
        </div>
      </div>
      <div>
        <label htmlFor={`${uid}-s`} className={`${LABEL} flex justify-between`}><span>Description <span className="font-normal text-body">(optional)</span></span><span className="font-normal tabular-nums text-body">{summary.length}/600</span></label>
        <textarea id={`${uid}-s`} rows={3} maxLength={600} value={summary} disabled={off} onChange={(e) => setSummary(e.target.value)} {...a11y('summary')} className={`${INPUT} resize-y`} />
        {err('summary')}
      </div>
      <fieldset className="grid min-w-0 gap-3" {...a11y('photos')}>
        <legend className={LABEL}>Photos <span className="font-normal text-body">({photos.length}/{MAX}, optional; the first is the cover photo)</span></legend>
        {photos.length > 0 && (
          <ul className="flex flex-wrap gap-3">
            {photos.map((p, i) => (
              <li key={p.key} className="grid gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                <img src={p.url} alt={`Photo ${i + 1}`} className="size-20 rounded-btn object-cover sm:size-24" />
                <button type="button" disabled={off} onClick={() => drop(p)} aria-label={`Remove photo ${i + 1}`} className={`${BTN_SECONDARY} min-h-9 px-2 text-xs`}>Remove</button>
              </li>
            ))}
          </ul>
        )}
        <input ref={fileInput} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files)} />
        {photos.length < MAX && (
          <button type="button" disabled={off} onClick={() => fileInput.current?.click()} className={`${BTN_SECONDARY} w-fit disabled:opacity-50`}>{busy ? 'Preparing photos…' : 'Add photos'}</button>
        )}
        {err('photos')}
      </fieldset>
      <div>
        <label htmlFor={`${uid}-v`} className={LABEL}>YouTube videos <span className="font-normal text-body">(optional, one link per line, up to {MAX})</span></label>
        <textarea id={`${uid}-v`} rows={2} value={videos} placeholder="https://youtu.be/…" disabled={off} onChange={(e) => setVideos(e.target.value)} {...a11y('videos')} className={`${INPUT} resize-y`} />
        {err('videos')}
      </div>
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={off} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? 'Saving…' : initial.id ? 'Save changes' : 'Add event'}</button>
        <button type="button" disabled={pending} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}
