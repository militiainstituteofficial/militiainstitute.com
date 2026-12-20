'use client';

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from 'react';
import { sileo } from 'sileo';
import { BTN_DANGER, BTN_PRIMARY, BTN_SECONDARY, CARD, CARD_HEAD, FOCUS, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import FieldError, { Req, RequiredNote, fieldErrors, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import Select from '@/app/admin/(panel)/_components/ui/Select';
import Switch from '@/app/admin/(panel)/_components/ui/Switch';
import Checkbox from '@/app/admin/(panel)/_components/ui/Checkbox';
import { toWebp } from '@/app/admin/(panel)/_components/image';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import { GALLERY_CATEGORIES, MAX_BULK, altFromFilename, splitBulk, validateGallery, type GalleryField } from '@/app/admin/(panel)/_data/gallery';
import { deleteGalleryPhoto, deleteGalleryPhotos, moveGalleryPhoto, saveGalleryPhoto } from '@/app/admin/(panel)/gallery/actions';

export type GalleryRow = { id: string; url: string; caption: string; alt: string; category: string; published: boolean; width: number; height: number };
type Values = { caption: string; alt: string; category: string; published: boolean };
type Picked = { blob: Blob; url: string; w: number; h: number };

const ICON_BTN = `grid size-11 shrink-0 place-items-center rounded-btn border border-line bg-white text-ink transition-colors hover:border-blue hover:text-blue-deep disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`;
const EMPTY: Values = { caption: '', alt: '', category: GALLERY_CATEGORIES[0], published: true };
const CATEGORY_OPTIONS = GALLERY_CATEGORIES.map((c) => ({ value: c, label: c }));

export default function GalleryManager({ rows, failed }: { rows: GalleryRow[]; failed: boolean }) {
  const canEdit = useCanEdit('gallery');
  const [adding, setAdding] = useState<null | 'one' | 'bulk'>(null);
  const shown = rows.filter((r) => r.published).length;
  const [picked, setPicked] = useState<Set<string>>(new Set());
  // Ids of photos that no longer exist (deleted elsewhere) drop out of the selection.
  const selected = rows.filter((r) => picked.has(r.id)).map((r) => r.id);
  const toggle = (id: string, on: boolean) => setPicked((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
  const removeSelected = async () => {
    const res = await deleteGalleryPhotos(selected);
    if ('error' in res) { sileo.error({ title: res.error }); return; }
    setPicked(new Set());
    sileo.success({ title: `${selected.length} photo${selected.length === 1 ? '' : 's'} deleted` });
  };

  return (
    <section aria-labelledby="gallery-h" className="space-y-5">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="gallery-h" className="text-base font-semibold text-ink">Gallery photos</h2>
          <p className="mt-1 text-sm text-body">
            {shown} of {rows.length} shown on the Gallery page, in this order. Changes go live as soon as you save.
          </p>
        </div>
        {canEdit && !adding && (
          <div className="flex w-full flex-wrap gap-2 sm:w-auto max-sm:[&>button]:flex-1">
            <button type="button" onClick={() => setAdding('bulk')} className={BTN_SECONDARY}>Bulk upload</button>
            <button type="button" onClick={() => setAdding('one')} className={BTN_PRIMARY}>Add photo</button>
          </div>
        )}
      </div>

      {adding && (
        <div className={`${CARD} p-4 sm:p-6`}>
          <h3 className="text-base font-semibold text-ink">{adding === 'bulk' ? 'Bulk upload' : 'New photo'}</h3>
          {adding === 'bulk' ? <BulkForm onDone={() => setAdding(null)} /> : <PhotoForm id={null} initial={EMPTY} onDone={() => setAdding(null)} />}
        </div>
      )}

      {failed ? (
        <EmptyState art="error" title="Could not load the photos" hint="Check your connection and reload the page. If it keeps happening, make sure supabase/gallery.sql has been run." />
      ) : rows.length === 0 && !adding ? (
        <EmptyState art="photos" title="No photos yet" hint="The Gallery page shows “Photos coming soon” until you add one." />
      ) : (
        <>
          {canEdit && rows.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <Checkbox
                checked={selected.length === rows.length}
                onChange={(on) => setPicked(new Set(on ? rows.map((r) => r.id) : []))}
                label="Select all"
              />
              <span aria-live="polite" className="text-sm text-body">{selected.length ? `${selected.length} selected` : ''}</span>
              {selected.length > 0 && (
                <>
                  <button type="button" onClick={() => setPicked(new Set())} className={BTN_SECONDARY}>Clear</button>
                  <ConfirmDelete name={`${selected.length} photo${selected.length === 1 ? '' : 's'}`} what="selection" onConfirm={removeSelected} triggerClassName={BTN_DANGER} />
                </>
              )}
            </div>
          )}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rows.map((r, i) => <Item key={r.id} row={r} index={i} count={rows.length} canEdit={canEdit} selected={picked.has(r.id)} onSelect={(on) => toggle(r.id, on)} />)}
          </ul>
        </>
      )}
    </section>
  );
}

function Item({ row, index, count, canEdit, selected, onSelect }: { row: GalleryRow; index: number; count: number; canEdit: boolean; selected: boolean; onSelect: (on: boolean) => void }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const name = row.caption || row.alt;

  const move = (dir: -1 | 1) => start(async () => {
    try {
      const res = await moveGalleryPhoto(row.id, dir);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `Moved photo ${dir < 0 ? 'earlier' : 'later'}` });
    } catch {
      sileo.error({ title: 'Could not move the photo. Check your connection and try again.' });
    }
  });
  const remove = async () => {
    const res = await deleteGalleryPhoto(row.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'Photo deleted' });
  };

  return (
    <li className={`${CARD} flex flex-col overflow-hidden ${editing ? 'sm:col-span-2' : ''} ${pending ? 'opacity-60' : ''} ${selected ? 'ring-2 ring-blue' : ''}`}>
      <div className="aspect-[4/3] w-full overflow-hidden bg-lab">
        {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
        <img src={row.url} alt={row.alt} width={row.width} height={row.height} loading="lazy" className="size-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        {canEdit && !editing && <Checkbox checked={selected} onChange={onSelect} disabled={pending} label={<span>Select<span className="sr-only"> photo {name}</span></span>} className="-my-2" />}
        <div className="min-w-0">
          <h3 className="break-words text-base font-semibold text-ink">{name}</h3>
          {row.caption && <p className="break-words text-sm text-body">{row.alt}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <StatusTag tone="accent">{row.category}</StatusTag>
          {!row.published && <StatusTag tone="neutral">Hidden</StatusTag>}
        </div>
        {canEdit && !editing && (
          <div className="mt-auto flex flex-wrap gap-2">
            <button type="button" onClick={() => move(-1)} disabled={pending || index === 0} aria-label={`Move ${name} earlier`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => move(1)} disabled={pending || index === count - 1} aria-label={`Move ${name} later`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit photo: ${name}`} className={`${BTN_SECONDARY} flex-1`}>Edit</button>
            <ConfirmDelete name={`photo ${name}`} what="photo" onConfirm={remove} disabled={pending} />
          </div>
        )}
        {editing && <PhotoForm id={row.id} initial={row} onDone={() => setEditing(false)} />}
      </div>
    </li>
  );
}

function PhotoForm({ id, initial, onDone }: { id: string | null; initial: Values; onDone: () => void }) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [v, setV] = useState<Values>({ caption: initial.caption, alt: initial.alt, category: initial.category, published: initial.published });
  const [pick, setPick] = useState<Picked | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<GalleryField, string>>>({});
  const [pending, start] = useTransition();
  const set = (p: Partial<Values>) => setV((o) => ({ ...o, ...p }));
  const off = pending || busy;

  // Free the local preview once it is replaced or the form closes.
  const url = pick?.url;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function choose(file: File | undefined) {
    if (input.current) input.current.value = '';
    if (!file) return;
    setBusy(true);
    setErrors((e) => ({ ...e, photo: undefined }));
    try {
      if (!file.type.startsWith('image/')) throw new Error('Choose a photo file (JPG, PNG or WebP).');
      const { blob, size } = await toWebp(file);
      setPick({ blob, url: URL.createObjectURL(blob), w: size.w, h: size.h });
    } catch (e) {
      const msg = e instanceof Error && /^(This|Choose)/.test(e.message) ? e.message : 'This file could not be opened as a photo.';
      setErrors((x) => ({ ...x, photo: msg }));
      sileo.error({ title: msg });
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next = validateGallery({ ...v, caption: v.caption.trim(), alt: v.alt.trim(), width: pick?.w ?? 0, height: pick?.h ?? 0 }, false);
    if (id === null && !pick) next.photo = 'Choose a photo.';
    setErrors(next);
    if (Object.keys(next).length) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    start(async () => {
      const f = new FormData();
      f.set('caption', v.caption); f.set('alt', v.alt); f.set('category', v.category); f.set('published', String(v.published));
      if (id === null && pick) { f.set('file', pick.blob, 'photo.webp'); f.set('width', String(pick.w)); f.set('height', String(pick.h)); }
      try {
        const res = await saveGalleryPhoto(id, f);
        if ('error' in res) {
          setErrors(res.fieldErrors ?? {});
          sileo.error({ title: res.error });
          focusFirstInvalid(form);
          return;
        }
        sileo.success({ title: id ? 'Photo saved' : 'Photo added' });
        onDone();
      } catch {
        sileo.error({ title: 'Could not save the photo. Check your connection and try again.' });
      }
    });
  }

  const { err, a11y } = fieldErrors(uid, errors);

  return (
    <form onSubmit={submit} noValidate className={`grid gap-4 ${id === null ? 'mt-4 border-t border-line pt-4' : ''}`}>
      <RequiredNote />
      {id === null && (
        <fieldset className="min-w-0" aria-describedby={errors.photo ? `${uid}-photo-e` : undefined}>
          <legend className={LABEL}>Photo<Req /></legend>
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid aspect-[4/3] w-48 place-items-center overflow-hidden rounded-btn border border-line bg-lab text-sm text-body">
              {pick
                // eslint-disable-next-line @next/next/no-img-element -- local preview of an unsaved file
                ? <img src={pick.url} alt="Preview of the chosen photo" className="size-full object-cover" />
                : <span>{busy ? 'Preparing…' : 'No photo chosen'}</span>}
            </div>
            <div className="grid gap-2">
              <p className="max-w-56 text-sm text-body">JPG, PNG or WebP. It is resized and saved as a WebP under 2 MB.</p>
              <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => choose(e.target.files?.[0])} />
              <button type="button" disabled={off} onClick={() => input.current?.click()} className={`${BTN_SECONDARY} w-fit disabled:opacity-50`}>{pick ? 'Replace photo' : 'Choose photo'}</button>
            </div>
          </div>
          <FieldError id={`${uid}-photo-e`} text={errors.photo} />
        </fieldset>
      )}
      <div>
        <label htmlFor={`${uid}-alt`} className={`${LABEL} flex justify-between`}><span>Alt text<Req /></span> <span className="font-normal tabular-nums text-body">{v.alt.length}/200</span></label>
        <input id={`${uid}-alt`} type="text" required maxLength={200} value={v.alt} disabled={off} placeholder="What the photo shows, for screen readers" onChange={(e) => set({ alt: e.target.value })} {...a11y('alt')} className={INPUT} />
        {err('alt')}
      </div>
      <div>
        <label htmlFor={`${uid}-caption`} className={`${LABEL} flex justify-between`}>Caption <span className="font-normal text-body">(optional) {v.caption.length}/120</span></label>
        <input id={`${uid}-caption`} type="text" maxLength={120} value={v.caption} disabled={off} onChange={(e) => set({ caption: e.target.value })} {...a11y('caption')} className={INPUT} />
        {err('caption')}
      </div>
      <div>
        <label htmlFor={`${uid}-cat`} className={LABEL}>Category<Req /></label>
        <Select id={`${uid}-cat`} value={v.category} onChange={(category) => set({ category })} options={CATEGORY_OPTIONS} disabled={off} {...a11y('category')} className={INPUT} />
        {err('category')}
      </div>
      <Switch checked={v.published} disabled={off} onChange={(published) => set({ published })} label="Show on site" />
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={off} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? 'Saving…' : id ? 'Save changes' : 'Add photo'}</button>
        <button type="button" disabled={off} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}

type Status = 'preparing' | 'ready' | 'uploading' | 'done' | 'error';
type Queued = { id: number; name: string; status: Status; error?: string; alt: string; caption: string; fe: Partial<Record<GalleryField, string>>; blob?: Blob; url?: string; w: number; h: number };

function BulkForm({ onDone }: { onDone: () => void }) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(0);
  const [items, setItems] = useState<Queued[]>([]);
  const [category, setCategory] = useState<string>(GALLERY_CATEGORIES[0]);
  const [published, setPublished] = useState(true);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const live = useRef(items);
  useEffect(() => { live.current = items; });
  useEffect(() => () => live.current.forEach((q) => q.url && URL.revokeObjectURL(q.url)), []);

  const patch = (id: number, p: Partial<Queued>) => setItems((l) => l.map((q) => (q.id === id ? { ...q, ...p } : q)));
  const drop = (qs: Queued[]) => { qs.forEach((q) => q.url && URL.revokeObjectURL(q.url)); const ids = qs.map((q) => q.id); setItems((l) => l.filter((q) => !ids.includes(q.id))); };

  function add(files: File[]) {
    if (input.current) input.current.value = '';
    const { accepted, skipped } = splitBulk(files, MAX_BULK - items.length);
    if (skipped) sileo.error({ title: `${skipped} file${skipped === 1 ? '' : 's'} skipped. Only photos are accepted, up to ${MAX_BULK} at a time.` });
    const queued = accepted.map((f) => ({ id: nextId.current++, name: f.name, status: 'preparing' as Status, alt: altFromFilename(f.name), caption: '', fe: {}, w: 0, h: 0 }));
    setItems((l) => [...l, ...queued]);
    accepted.forEach(async (f, i) => {
      const id = queued[i].id;
      try {
        const { blob, size } = await toWebp(f);
        patch(id, { status: 'ready', blob, url: URL.createObjectURL(blob), w: size.w, h: size.h });
      } catch (e) {
        patch(id, { status: 'error', error: e instanceof Error && /^(This|Choose)/.test(e.message) ? e.message : 'This file could not be opened as a photo.' });
      }
    });
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const todo = items.filter((q) => q.blob);
    const fes = todo.map((q) => validateGallery({ caption: q.caption, alt: q.alt, category, width: q.w, height: q.h }, true));
    if (fes.some((f) => Object.keys(f).length)) {
      todo.forEach((q, i) => patch(q.id, { fe: fes[i] }));
      sileo.error({ title: 'Add alt text to every photo first.' });
      focusFirstInvalid(e.currentTarget);
      return;
    }
    setBusy(true);
    const done: Queued[] = [];
    // Sequential so each photo gets the next gallery position.
    for (const q of todo) {
      patch(q.id, { status: 'uploading', error: undefined, fe: {} });
      const f = new FormData();
      f.set('caption', q.caption); f.set('alt', q.alt); f.set('category', category); f.set('published', String(published));
      f.set('file', q.blob!, 'photo.webp'); f.set('width', String(q.w)); f.set('height', String(q.h));
      try {
        const res = await saveGalleryPhoto(null, f);
        if ('error' in res) patch(q.id, { status: 'error', error: res.error });
        else { patch(q.id, { status: 'done' }); done.push(q); }
      } catch {
        patch(q.id, { status: 'error', error: 'Could not save the photo. Check your connection and try again.' });
      }
    }
    drop(done);
    setBusy(false);
    const failed = todo.length - done.length;
    if (failed) sileo.error({ title: `${done.length} added, ${failed} failed` });
    else { sileo.success({ title: `${done.length} photo${done.length === 1 ? '' : 's'} added` }); onDone(); }
  }

  const ready = items.filter((q) => q.blob).length;
  const full = items.length >= MAX_BULK;

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 border-t border-line pt-4">
      <RequiredNote />
      <div
        onDragOver={(e) => { e.preventDefault(); if (!busy && !full) setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) add(Array.from(e.dataTransfer.files)); }}
        className={`grid justify-items-center gap-2 rounded-btn border-2 border-dashed p-6 text-center text-sm text-body transition-colors ${over ? 'border-blue bg-lab' : 'border-line'}`}
      >
        <p>Drag photos here, or choose them from your device. Up to {MAX_BULK} at a time, each saved as a WebP under 2 MB.</p>
        <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => add(Array.from(e.target.files ?? []))} />
        <button type="button" disabled={busy || full} onClick={() => input.current?.click()} className={`${BTN_SECONDARY} disabled:opacity-50`}>Choose photos</button>
      </div>
      <p aria-live="polite" className="text-sm text-body">
        {busy ? `Uploading ${items.filter((q) => q.status === 'done').length + 1} of ${ready}…` : items.length ? `${items.length} of ${MAX_BULK} photos queued.` : ''}
      </p>

      {items.length > 0 && (
        <ul className="grid gap-3">
          {items.map((q) => {
            const { err, a11y } = fieldErrors(`${uid}-${q.id}`, q.fe);
            return (
              <li key={q.id} className="flex flex-wrap gap-3 rounded-btn border border-line p-3 sm:flex-nowrap">
                <div className="grid aspect-[4/3] w-28 shrink-0 place-items-center overflow-hidden rounded-btn border border-line bg-lab text-xs text-body">
                  {q.url
                    // eslint-disable-next-line @next/next/no-img-element -- local preview of an unsaved file
                    ? <img src={q.url} alt={`Preview of ${q.name}`} className="size-full object-cover" />
                    : <span>{q.status === 'preparing' ? 'Preparing…' : 'No preview'}</span>}
                </div>
                <div className="grid min-w-0 flex-1 gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 break-words text-sm font-semibold text-ink">{q.name}</span>
                    <span className="shrink-0 text-sm text-body">{{ preparing: 'Preparing…', ready: 'Ready', uploading: 'Uploading…', done: 'Done', error: 'Failed' }[q.status]}</span>
                  </div>
                  {q.status === 'error' && <FieldError text={q.error} />}
                  {q.blob && (
                    <>
                      <div>
                        <label htmlFor={`${uid}-${q.id}-alt`} className={LABEL}>Alt text<Req /></label>
                        <input id={`${uid}-${q.id}-alt`} type="text" required maxLength={200} value={q.alt} disabled={busy} placeholder="What the photo shows, for screen readers" onChange={(e) => patch(q.id, { alt: e.target.value })} {...a11y('alt')} className={INPUT} />
                        {err('alt')}
                      </div>
                      <div>
                        <label htmlFor={`${uid}-${q.id}-caption`} className={LABEL}>Caption <span className="font-normal text-body">(optional)</span></label>
                        <input id={`${uid}-${q.id}-caption`} type="text" maxLength={120} value={q.caption} disabled={busy} onChange={(e) => patch(q.id, { caption: e.target.value })} {...a11y('caption')} className={INPUT} />
                        {err('caption')}
                      </div>
                    </>
                  )}
                  <button type="button" disabled={busy} onClick={() => drop([q])} aria-label={`Remove ${q.name}`} className={`${BTN_SECONDARY} w-fit disabled:opacity-50`}>Remove</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div>
        <label htmlFor={`${uid}-cat`} className={LABEL}>Category for all photos<Req /></label>
        <Select id={`${uid}-cat`} value={category} onChange={setCategory} options={CATEGORY_OPTIONS} disabled={busy} className={INPUT} />
      </div>
      <Switch checked={published} disabled={busy} onChange={setPublished} label="Show on site" />
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={busy || !ready || items.some((q) => q.status === 'preparing')} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{busy ? 'Uploading…' : `Upload ${ready} photo${ready === 1 ? '' : 's'}`}</button>
        <button type="button" disabled={busy} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}
