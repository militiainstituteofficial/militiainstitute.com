'use client';

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from 'react';
import { sileo } from 'sileo';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, CARD_HEAD, FOCUS, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import ConfirmDelete from '@/app/admin/(panel)/_components/ui/ConfirmDelete';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import FieldError, { fieldErrors } from '@/app/admin/(panel)/_components/ui/FieldError';
import Select from '@/app/admin/(panel)/_components/ui/Select';
import Switch from '@/app/admin/(panel)/_components/ui/Switch';
import { toWebp } from '@/app/admin/(panel)/_components/image';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import { GALLERY_CATEGORIES, type GalleryField } from '@/app/admin/(panel)/_data/gallery';
import { deleteGalleryPhoto, moveGalleryPhoto, saveGalleryPhoto } from '@/app/admin/(panel)/gallery/actions';

export type GalleryRow = { id: string; url: string; caption: string; alt: string; category: string; published: boolean; width: number; height: number };
type Values = { caption: string; alt: string; category: string; published: boolean };
type Picked = { blob: Blob; url: string; w: number; h: number };

const ICON_BTN = `grid size-11 shrink-0 place-items-center rounded-btn border border-line bg-white text-ink transition-colors hover:border-blue hover:text-blue-deep disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`;
const EMPTY: Values = { caption: '', alt: '', category: GALLERY_CATEGORIES[0], published: true };
const CATEGORY_OPTIONS = GALLERY_CATEGORIES.map((c) => ({ value: c, label: c }));

export default function GalleryManager({ rows, failed }: { rows: GalleryRow[]; failed: boolean }) {
  const canEdit = useCanEdit('gallery');
  const [adding, setAdding] = useState(false);
  const shown = rows.filter((r) => r.published).length;

  return (
    <section aria-labelledby="gallery-h" className="space-y-5">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="gallery-h" className="text-base font-semibold text-ink">Gallery photos</h2>
          <p className="mt-1 text-sm text-body">
            {shown} of {rows.length} shown on the Gallery page, in this order. Changes go live as soon as you save.
          </p>
        </div>
        {canEdit && !adding && <button type="button" onClick={() => setAdding(true)} className={`${BTN_PRIMARY} w-full sm:w-auto`}>Add photo</button>}
      </div>

      {adding && (
        <div className={`${CARD} p-4 sm:p-6`}>
          <h3 className="text-base font-semibold text-ink">New photo</h3>
          <PhotoForm id={null} initial={EMPTY} onDone={() => setAdding(false)} />
        </div>
      )}

      {failed ? (
        <EmptyState title="Could not load the photos" hint="Check your connection and reload the page. If it keeps happening, make sure supabase/gallery.sql has been run." />
      ) : rows.length === 0 && !adding ? (
        <EmptyState title="No photos yet" hint="The Gallery page shows “Photos coming soon” until you add one." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((r, i) => <Item key={r.id} row={r} index={i} count={rows.length} canEdit={canEdit} />)}
        </ul>
      )}
    </section>
  );
}

function Item({ row, index, count, canEdit }: { row: GalleryRow; index: number; count: number; canEdit: boolean }) {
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
    <li className={`${CARD} flex flex-col overflow-hidden ${editing ? 'sm:col-span-2' : ''} ${pending ? 'opacity-60' : ''}`}>
      <div className="aspect-[4/3] w-full overflow-hidden bg-lab">
        {/* eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail */}
        <img src={row.url} alt={row.alt} width={row.width} height={row.height} loading="lazy" className="size-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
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

  function submit(e: FormEvent) {
    e.preventDefault();
    if (id === null && !pick) {
      setErrors({ photo: 'Choose a photo.' });
      sileo.error({ title: 'Choose a photo first.' });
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
    <form onSubmit={submit} className={`grid gap-4 ${id === null ? 'mt-4 border-t border-line pt-4' : ''}`}>
      {id === null && (
        <fieldset className="min-w-0" aria-describedby={errors.photo ? `${uid}-photo-e` : undefined}>
          <legend className={LABEL}>Photo</legend>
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
        <label htmlFor={`${uid}-alt`} className={`${LABEL} flex justify-between`}>Alt text <span className="font-normal tabular-nums text-body">{v.alt.length}/200</span></label>
        <input id={`${uid}-alt`} type="text" required maxLength={200} value={v.alt} disabled={off} placeholder="What the photo shows, for screen readers" onChange={(e) => set({ alt: e.target.value })} {...a11y('alt')} className={INPUT} />
        {err('alt')}
      </div>
      <div>
        <label htmlFor={`${uid}-caption`} className={`${LABEL} flex justify-between`}>Caption <span className="font-normal text-body">(optional) {v.caption.length}/120</span></label>
        <input id={`${uid}-caption`} type="text" maxLength={120} value={v.caption} disabled={off} onChange={(e) => set({ caption: e.target.value })} {...a11y('caption')} className={INPUT} />
        {err('caption')}
      </div>
      <div>
        <label htmlFor={`${uid}-cat`} className={LABEL}>Category</label>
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
