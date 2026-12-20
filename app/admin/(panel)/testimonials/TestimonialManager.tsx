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
import AvatarField, { renderAvatar, type AvatarState } from '@/app/admin/(panel)/testimonials/AvatarField';
import { deleteTestimonial, moveTestimonial, saveTestimonial, type TestimonialInput } from '@/app/admin/(panel)/testimonials/actions';
import { useDragSort } from '@/app/admin/(panel)/testimonials/useDragSort';

export type TestimonialRow = TestimonialInput & { id: string };
type Errors = Partial<Record<'name' | 'role' | 'body' | 'rating' | 'photo', string>>;

const ICON_BTN = `grid size-11 place-items-center rounded-btn border border-line bg-white text-ink transition-colors hover:border-blue hover:text-blue-deep disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS}`;
const EMPTY: TestimonialInput = { name: '', role: 'Student, Militia Institute', body: '', rating: 5, featured: false, published: true, photo: null };

function Stars({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span role="img" aria-label={`${n} out of 5 stars`} className={`inline-flex gap-0.5 text-amber ${className}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} aria-hidden="true" viewBox="0 0 24 24" className={`size-4 ${i <= n ? 'fill-current' : 'fill-none text-line'}`} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round">
          <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" />
        </svg>
      ))}
    </span>
  );
}

export default function TestimonialManager({ rows }: { rows: TestimonialRow[] }) {
  const canEdit = useCanEdit('testimonials');
  const [adding, setAdding] = useState(false);
  const shown = rows.filter((r) => r.published).length;
  const { list, over, dragProps } = useDragSort(rows, async (r, to) => {
    try {
      const res = await moveTestimonial(r.id, to);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `Moved ${r.name} to position ${to + 1}` });
    } catch {
      sileo.error({ title: 'Could not move the testimonial. Check your connection and try again.' });
    }
  });

  return (
    <section aria-labelledby="testimonials-h" className="space-y-5">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="testimonials-h" className="text-base font-semibold text-ink">Written testimonials</h2>
          <p className="mt-1 text-sm text-body">
            {shown} of {rows.length} shown. The featured one appears as the large card; the rest scroll beside it in this order. To reorder, drag a card by its handle or use the arrows. Changes go live as soon as you save.
          </p>
        </div>
        {canEdit && !adding && <button type="button" onClick={() => setAdding(true)} className={`${BTN_PRIMARY} w-full sm:w-auto`}>Add testimonial</button>}
      </div>

      {adding && (
        <div className={`${CARD} p-4 sm:p-6`}>
          <h3 className="text-base font-semibold text-ink">New testimonial</h3>
          <EditForm id={null} initial={EMPTY} onDone={() => setAdding(false)} />
        </div>
      )}

      {rows.length === 0 && !adding ? (
        <EmptyState art="quote" title="No testimonials yet" hint="The testimonials section is hidden on the home page until you add one." />
      ) : (
        <ol className="space-y-4">
          {list.map((r, i) => <Item key={r.id} row={r} index={i} count={list.length} canEdit={canEdit} drag={dragProps(i)} over={over === i} />)}
        </ol>
      )}
    </section>
  );
}

function Item({ row, index, count, canEdit, drag, over }: { row: TestimonialRow; index: number; count: number; canEdit: boolean; drag: object; over: boolean }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const id = useId();

  const move = (dir: -1 | 1) => start(async () => {
    try {
      const res = await moveTestimonial(row.id, index + dir);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `Moved ${row.name} ${dir < 0 ? 'up' : 'down'}` });
    } catch {
      sileo.error({ title: 'Could not move the testimonial. Check your connection and try again.' });
    }
  });
  const remove = async () => {
    const res = await deleteTestimonial(row.id);
    if ('error' in res) sileo.error({ title: res.error });
    else sileo.success({ title: 'Testimonial deleted' });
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
        <span aria-hidden="true" className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-card bg-mist text-lg font-semibold text-blue">
          {row.photo
            // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
            ? <img src={row.photo} alt="" className="absolute inset-0 size-full object-cover" />
            : row.name[0]?.toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={`${id}-h`} className="flex flex-wrap items-center gap-x-2 gap-y-1 break-words text-base font-semibold text-ink">
            {row.name}
            {row.featured && <StatusTag tone="accent">Featured</StatusTag>}
            {!row.published && <StatusTag tone="neutral">Hidden</StatusTag>}
          </h3>
          <p className="break-words text-sm text-body">{row.role || 'No role'}</p>
          {!editing && (
            <>
              <Stars n={row.rating} className="mt-3" />
              <blockquote className="mt-2 max-w-[65ch] text-pretty break-words text-ink">“{row.body}”</blockquote>
            </>
          )}
        </div>
        </div>
        {canEdit && !editing && (
          <div className="flex flex-wrap gap-2 md:shrink-0 md:justify-end max-sm:[&>button]:flex-1">
            <button type="button" onClick={() => move(-1)} disabled={pending || index === 0} aria-label={`Move ${row.name} up`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </button>
            <button type="button" onClick={() => move(1)} disabled={pending || index === count - 1} aria-label={`Move ${row.name} down`} className={ICON_BTN}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
            </button>
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit testimonial from ${row.name}`} className={BTN_SECONDARY}>Edit</button>
            <ConfirmDelete name={`Testimonial from ${row.name}`} what="testimonial" onConfirm={remove} disabled={pending} />
          </div>
        )}
      </div>
      {editing && <EditForm id={row.id} initial={row} onDone={() => setEditing(false)} />}
    </li>
  );
}

function EditForm({ id, initial, onDone }: { id: string | null; initial: TestimonialInput; onDone: () => void }) {
  const uid = useId();
  const [v, setV] = useState<TestimonialInput>({ name: initial.name, role: initial.role, body: initial.body, rating: initial.rating, featured: initial.featured, published: initial.published, photo: initial.photo });
  const [avatar, setAvatar] = useState<AvatarState>({ mode: 'keep', saved: initial.photo, pick: null });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, start] = useTransition();
  const set = (p: Partial<TestimonialInput>) => setV((o) => ({ ...o, ...p }));

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: Errors = {};
    if (!v.name.trim()) next.name = 'Enter a name.';
    if (!v.body.trim()) next.body = 'Enter what they said.';
    setErrors(next);
    if (next.name || next.body) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    start(async () => {
      const f = new FormData();
      f.set('name', v.name); f.set('role', v.role); f.set('body', v.body); f.set('rating', String(v.rating));
      f.set('featured', String(v.featured)); f.set('published', String(v.published)); f.set('photo', avatar.mode);
      if (avatar.mode === 'new' && avatar.pick) {
        try { f.set('file', await renderAvatar(avatar.pick), 'photo.webp'); } catch (err) {
          const msg = err instanceof Error ? err.message : 'Could not prepare the photo.';
          setErrors({ photo: msg });
          sileo.error({ title: msg });
          return;
        }
      }
      try {
        const res = await saveTestimonial(id, f);
        if ('error' in res) {
          setErrors(res.fieldErrors ?? {});
          sileo.error({ title: res.error });
          focusFirstInvalid(form);
          return;
        }
        sileo.success({ title: id ? 'Testimonial saved' : 'Testimonial added' });
        onDone();
      } catch {
        sileo.error({ title: 'Could not save the testimonial. Check your connection and try again.' });
      }
    });
  }

  const { err, a11y } = fieldErrors(uid, errors);

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 border-t border-line pt-4">
      <RequiredNote />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-n`} className={LABEL}>Name<Req /></label>
          <input id={`${uid}-n`} type="text" required maxLength={80} autoFocus value={v.name} disabled={pending} onChange={(e) => set({ name: e.target.value })} {...a11y('name')} className={INPUT} />
          {err('name')}
        </div>
        <div>
          <label htmlFor={`${uid}-r`} className={LABEL}>Role <span className="font-normal text-body">(optional)</span></label>
          <input id={`${uid}-r`} type="text" maxLength={120} value={v.role} placeholder="Student, Militia Institute" disabled={pending} onChange={(e) => set({ role: e.target.value })} {...a11y('role')} className={INPUT} />
          {err('role')}
        </div>
      </div>
      <AvatarField id={uid} name={v.name} value={avatar} onChange={setAvatar} disabled={pending} error={errors.photo} />
      <div>
        <label htmlFor={`${uid}-b`} className={`${LABEL} flex justify-between`}><span>What they said<Req /></span> <span className="font-normal tabular-nums text-body">{v.body.length}/600</span></label>
        <textarea id={`${uid}-b`} required rows={3} maxLength={600} value={v.body} disabled={pending} onChange={(e) => set({ body: e.target.value })} {...a11y('body')} className={`${INPUT} resize-y`} />
        {err('body')}
      </div>
      <fieldset {...a11y('rating')}>
        <legend className={LABEL}>Rating<Req /></legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input type="radio" name={`${uid}-rating`} value={n} checked={v.rating === n} disabled={pending} onChange={() => set({ rating: n })} className="peer sr-only" />
              <span className="flex min-h-11 items-center gap-1 rounded-btn border border-line bg-white px-3 text-sm font-medium text-body transition-colors hover:border-blue peer-checked:border-blue peer-checked:bg-mist peer-checked:text-blue peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue">
                {n} <span aria-hidden="true">★</span><span className="sr-only">{n === 1 ? 'star' : 'stars'}</span>
              </span>
            </label>
          ))}
        </div>
        {err('rating')}
      </fieldset>
      <div className="flex flex-wrap gap-x-8 gap-y-2">
        <Switch checked={v.published} disabled={pending} onChange={(published) => set({ published })} label="Show on site" />
        <Switch checked={v.featured} disabled={pending} onChange={(featured) => set({ featured })} label="Feature as the large card" />
      </div>
      {v.featured && !initial.featured && <p className="text-sm text-body">The currently featured testimonial will move into the scrolling list.</p>}
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={pending} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? 'Saving…' : id ? 'Save changes' : 'Add testimonial'}</button>
        <button type="button" disabled={pending} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}
