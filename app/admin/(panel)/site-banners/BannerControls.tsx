'use client';

import { useId, useOptimistic, useState, useTransition, type FormEvent } from 'react';
import { sileo } from 'sileo';
import { BANNER_DEFAULTS, BANNER_ICONS, HAS_ICON, HAS_PHOTO, PHOTO_DEFAULTS, bannerBadge, isLive, todayIST, type BannerIcon, type BannerId, type BannerPhoto } from '@/app/lib/banners';
import BannerImage from '@/app/components/BannerImage';
import PhotoField, { type PhotoState } from '@/app/admin/(panel)/site-banners/PhotoField';
import Icon from '@/app/components/Icon';
import IconSprite from '@/app/components/IconSprite';
import { BTN_PRIMARY, BTN_SECONDARY, CARD, CARD_HEAD, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { Req, RequiredNote, fieldErrors, focusFirstInvalid } from '@/app/admin/(panel)/_components/ui/FieldError';
import Switch from '@/app/admin/(panel)/_components/ui/Switch';
import { useCanEdit } from '@/app/admin/(panel)/_components/RoleContext';
import { saveBanner, setBannerEnabled } from '@/app/admin/(panel)/site-banners/actions';
import DatePicker from '@/app/admin/(panel)/_components/ui/DatePicker';

export type BannerRow = { id: BannerId; enabled: boolean; title: string; body: string; icon: BannerIcon; startsOn: string; endsOn: string | null; photo: BannerPhoto | null };
type Errors = { title?: string; body?: string; icon?: string; startsOn?: string; endsOn?: string; photo?: string; alt?: string };
type PhotoBanner = keyof typeof PHOTO_DEFAULTS;

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (d: string) => `${+d.slice(8, 10)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;

function status(r: BannerRow): { label: string; tone: 'accent' | 'neutral' } {
  const today = todayIST();
  if (!r.enabled) return { label: 'Off', tone: 'neutral' };
  if (isLive(r, today)) return { label: 'Live', tone: 'accent' };
  return r.startsOn > today ? { label: 'Scheduled', tone: 'neutral' } : { label: 'Ended', tone: 'neutral' };
}

export default function BannerControls({ rows }: { rows: BannerRow[] }) {
  const canEdit = useCanEdit('site-banners');
  return (
    <section aria-labelledby="site-banners-h" className="space-y-5">
      <IconSprite />
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl">
          <h2 id="site-banners-h" className="text-base font-semibold text-ink">Banners on the home page</h2>
          <p className="mt-1 text-sm text-body">A banner shows when it is on and today is between its start and end dates. The corner popup is labelled New for its first 7 days, Ends soon in its last 3 days and Last day on its end date. Changes go live as soon as you save; date changes take effect within an hour.</p>
        </div>
      </div>
      <ul className="space-y-4">
        {rows.map((r) => <BannerCard key={r.id} row={r} canEdit={canEdit} />)}
      </ul>
    </section>
  );
}

function BannerCard({ row, canEdit }: { row: BannerRow; canEdit: boolean }) {
  const d = BANNER_DEFAULTS[row.id];
  const id = useId();
  const [editing, setEditing] = useState(false);
  const s = status(row);
  const badge = bannerBadge(row);

  return (
    <li className={`${CARD} p-4 sm:p-6`} aria-labelledby={`${id}-h`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 id={`${id}-h`} className="flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
            {d.name}
            <StatusTag tone={s.tone}>{s.label}</StatusTag>
            {badge && <StatusTag tone={badge === 'New' ? 'accent' : 'attention'}>{badge}</StatusTag>}
          </h3>
          <p className="mt-1 text-sm text-body">{d.where}</p>
        </div>
        {canEdit && !editing && (
          <div className="flex flex-wrap items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
            <QuickToggle row={row} />
            <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${d.name}`} className={BTN_SECONDARY}>Edit</button>
          </div>
        )}
      </div>

      {editing ? (
        <EditForm row={row} id={id} onDone={() => setEditing(false)} />
      ) : (
        <dl className="mt-4 grid gap-x-6 gap-y-1 border-t border-line pt-4 text-sm max-sm:[&>dd]:mb-2 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-y-3">
          {HAS_ICON.includes(row.id) && (
            <>
              <dt className="text-body">Icon</dt>
              <dd className="flex items-center gap-2 text-ink"><span className="grid size-8 place-items-center rounded-btn bg-mist text-lg text-blue"><Icon name={row.icon} /></span>{BANNER_ICONS[row.icon]}</dd>
            </>
          )}
          {HAS_PHOTO.includes(row.id) && (
            <>
              <dt className="text-body">Photo</dt>
              <dd className="flex flex-wrap items-center gap-3 text-ink">
                <span className="relative block h-16 w-28 overflow-hidden rounded-btn bg-navy">
                  <BannerImage src={row.photo?.src ?? PHOTO_DEFAULTS[row.id as PhotoBanner].src} alt="" x={row.photo?.x} y={row.photo?.y} zoom={row.photo?.zoom} sizes="112px" />
                </span>
                {row.photo ? (row.photo.alt || 'Custom photo') : <span className="text-body">Built-in photo (default)</span>}
              </dd>
            </>
          )}
          <dt className="text-body">Headline</dt>
          <dd className="break-words font-semibold text-ink">{row.title || d.title}{!row.title && <span className="ml-2 font-normal text-body">(default)</span>}</dd>
          <dt className="text-body">Text</dt>
          <dd className="break-words text-ink">{row.body || d.body}{!row.body && <span className="ml-2 text-body">(default)</span>}</dd>
          <dt className="text-body">Dates</dt>
          <dd className="text-ink tabular-nums">{day(row.startsOn)} – {row.endsOn ? day(row.endsOn) : 'no end date'}</dd>
        </dl>
      )}
    </li>
  );
}

function EditForm({ row, id, onDone }: { row: BannerRow; id: string; onDone: () => void }) {
  const d = BANNER_DEFAULTS[row.id];
  const [enabled, setEnabled] = useState(row.enabled);
  const [title, setTitle] = useState(row.title);
  const [body, setBody] = useState(row.body);
  const [icon, setIcon] = useState<BannerIcon>(row.icon);
  const [startsOn, setStartsOn] = useState(row.startsOn);
  const [endsOn, setEndsOn] = useState(row.endsOn ?? '');
  const [photo, setPhoto] = useState<PhotoState>({ mode: 'keep', blob: null, src: row.photo?.src ?? null, x: row.photo?.x ?? 50, y: row.photo?.y ?? 50, zoom: row.photo?.zoom ?? 1, alt: row.photo?.alt ?? '' });
  const [errors, setErrors] = useState<Errors>({});
  const [pending, start] = useTransition();

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: Errors = {};
    if (!startsOn) next.startsOn = 'Enter a start date.';
    if (endsOn && startsOn && endsOn < startsOn) next.endsOn = 'The end date must be on or after the start date.';
    // Same rule as saveBanner: the welcome popup's own photo needs a description.
    const ownPhoto = photo.mode === 'new' || (photo.mode === 'keep' && !!photo.src);
    if (row.id === 'welcome-popup' && ownPhoto && !photo.alt.trim()) next.alt = 'Describe the photo for people who cannot see it.';
    setErrors(next);
    if (Object.keys(next).length) {
      sileo.error({ title: 'Fix the highlighted fields.' });
      focusFirstInvalid(form);
      return;
    }
    start(async () => {
      const f = new FormData();
      for (const [k, v] of Object.entries({ enabled: String(enabled), title, body, icon, startsOn, endsOn })) f.set(k, v);
      if (HAS_PHOTO.includes(row.id)) {
        f.set('photo', photo.mode);
        if (photo.mode === 'new' && photo.blob) f.set('file', photo.blob, 'photo.webp');
        f.set('x', String(photo.x)); f.set('y', String(photo.y)); f.set('zoom', String(photo.zoom)); f.set('alt', photo.alt.trim());
      }
      try {
        const res = await saveBanner(row.id, f);
        if ('error' in res) {
          setErrors(res.fieldErrors ?? {});
          sileo.error({ title: res.error });
          focusFirstInvalid(form);
          return;
        }
        sileo.success({ title: `${d.name} saved` });
        onDone();
      } catch {
        sileo.error({ title: 'Could not save the banner. Check your connection and try again.' });
      }
    });
  }

  const { err, a11y } = fieldErrors(id, errors);

  return (
    <form onSubmit={submit} noValidate className="mt-4 grid gap-4 border-t border-line pt-4">
      <RequiredNote />
      <Switch checked={enabled} disabled={pending} onChange={setEnabled} label="Show on site" />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor={`${id}-t`} className={LABEL}>Headline</label>
          <input id={`${id}-t`} type="text" maxLength={120} value={title} placeholder={d.title} disabled={pending} onChange={(e) => setTitle(e.target.value)} {...a11y('title')} className={INPUT} />
          {err('title')}
        </div>
        <div>
          <label htmlFor={`${id}-b`} className={LABEL}>Text</label>
          <textarea id={`${id}-b`} rows={2} maxLength={300} value={body} placeholder={d.body} disabled={pending} onChange={(e) => setBody(e.target.value)} {...a11y('body')} className={`${INPUT} resize-y`} />
          {err('body')}
        </div>
        <div>
          <label htmlFor={`${id}-s`} className={LABEL}>Start date<Req /></label>
          <DatePicker id={`${id}-s`} required value={startsOn} disabled={pending} onChange={setStartsOn} {...a11y('startsOn')} className={INPUT} />
          {err('startsOn')}
        </div>
        <div>
          <label htmlFor={`${id}-e`} className={LABEL}>End date <span className="font-normal text-body">(optional)</span></label>
          <DatePicker id={`${id}-e`} min={startsOn} clearable value={endsOn} disabled={pending} onChange={setEndsOn} {...a11y('endsOn')} className={INPUT} />
          {err('endsOn')}
        </div>
      </div>
      {HAS_ICON.includes(row.id) && (
        <fieldset {...a11y('icon')}>
          <legend className={LABEL}>Icon</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(BANNER_ICONS) as BannerIcon[]).map((k) => (
              <label key={k} title={BANNER_ICONS[k]} className="cursor-pointer">
                <input type="radio" name={`${id}-icon`} value={k} checked={icon === k} disabled={pending} onChange={() => setIcon(k)} className="peer sr-only" />
                <span className="grid size-11 place-items-center rounded-btn border border-line bg-white text-xl text-body transition-colors hover:border-blue peer-checked:border-blue peer-checked:bg-mist peer-checked:text-blue peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue">
                  <Icon name={k} />
                  <span className="sr-only">{BANNER_ICONS[k]}</span>
                </span>
              </label>
            ))}
          </div>
          {err('icon')}
        </fieldset>
      )}
      {HAS_PHOTO.includes(row.id) && (
        <PhotoField banner={row.id as PhotoBanner} id={id} value={photo} onChange={setPhoto} disabled={pending} error={errors.photo} altError={errors.alt} />
      )}
      <p className="text-sm text-body">Leave headline or text empty to use the default wording.</p>
      <div className="flex flex-wrap gap-2 max-sm:[&>button]:flex-1">
        <button type="submit" disabled={pending} className={`${BTN_PRIMARY} disabled:cursor-not-allowed disabled:opacity-50`}>{pending ? 'Saving…' : 'Save changes'}</button>
        <button type="button" disabled={pending} onClick={onDone} className={BTN_SECONDARY}>Cancel</button>
      </div>
    </form>
  );
}

/** On/off straight from the card; flips at once and rolls back if the save fails. */
function QuickToggle({ row }: { row: BannerRow }) {
  const name = BANNER_DEFAULTS[row.id].name;
  const [on, setOn] = useOptimistic(row.enabled);
  const [pending, start] = useTransition();
  const toggle = (v: boolean) => start(async () => {
    setOn(v);
    try {
      const res = await setBannerEnabled(row.id, v);
      if ('error' in res) sileo.error({ title: res.error });
      else sileo.success({ title: `${name} turned ${v ? 'on' : 'off'}` });
    } catch {
      sileo.error({ title: `Could not turn ${name} ${v ? 'on' : 'off'}. Check your connection and try again.` });
    }
  });
  return <Switch checked={on} disabled={pending} onChange={toggle} label="Show on site" />;
}
