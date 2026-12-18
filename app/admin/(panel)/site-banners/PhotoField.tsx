import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from 'react';
import { sileo } from 'sileo';
import { PHOTO_DEFAULTS } from '@/app/lib/banners';
import BannerImage from '@/app/components/BannerImage';
import FieldError, { Req } from '@/app/admin/(panel)/_components/ui/FieldError';
import { clamp, cropKey, round, toWebp, useDrag } from '@/app/admin/(panel)/_components/image';
import { BTN_SECONDARY, INPUT, LABEL } from '@/app/admin/(panel)/_components/ui/styles';

/** "keep" = the saved photo (or the built-in one if none), "default" = back to the built-in one, "new" = `blob` replaces it. */
export type PhotoState = { mode: 'keep' | 'default' | 'new'; blob: Blob | null; src: string | null; x: number; y: number; zoom: number; alt: string };
type Size = { w: number; h: number };

const line = 'color-mix(in srgb, var(--white) 60%, transparent)';
// Rule-of-thirds guide: two hairlines per axis.
const thirds = (dir: 'right' | 'bottom') =>
  `linear-gradient(to ${dir}, transparent calc(33.33% - .5px), ${line} calc(33.33% - .5px) calc(33.33% + .5px), transparent calc(33.33% + .5px) calc(66.66% - .5px), ${line} calc(66.66% - .5px) calc(66.66% + .5px), transparent calc(66.66% + .5px))`;

export default function PhotoField({ banner, id, value, onChange, disabled, error, altError }: {
  banner: 'welcome-popup' | 'corner-toast'; id: string; value: PhotoState; onChange: (v: PhotoState) => void; disabled: boolean; error?: string; altError?: string;
}) {
  const def = PHOTO_DEFAULTS[banner];
  const custom = value.mode !== 'default' && value.src;
  const src = custom ? value.src! : def.src;
  const input = useRef<HTMLInputElement>(null);
  const [nat, setNat] = useState<Size | null>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [note, setNote] = useState('');
  const [over, setOver] = useState(false);
  // `pick` finishes after an await: write through the latest value so edits made meanwhile survive.
  const latest = useRef(value);
  latest.current = value;

  // Natural size of the photo, needed to turn a drag in pixels into a focal-point change.
  useEffect(() => {
    let live = true;
    const img = new window.Image();
    img.onload = () => live && setNat({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = src;
    return () => { live = false; };
  }, [src]);
  // Free the local preview URL once it is replaced or the form closes.
  useEffect(() => () => { if (value.src?.startsWith('blob:')) URL.revokeObjectURL(value.src); }, [value.src]);

  const fail = (msg: string) => { setLocalError(msg); sileo.error({ title: msg }); };
  async function pick(file: File | undefined) {
    if (!file) return;
    setLocalError('');
    setNote('');
    if (!file.type.startsWith('image/')) { fail('Choose a photo file (JPG, PNG or WebP).'); return; }
    setBusy(true);
    try {
      const { blob, size } = await toWebp(file);
      setNat(size);
      onChange({ ...latest.current, mode: 'new', blob, src: URL.createObjectURL(blob), x: 50, y: 50, zoom: 1 });
      if (size.w < 800) setNote('This photo is small and may look blurry on large screens.');
    } catch (e) {
      fail(e instanceof Error && e.message.startsWith('This') ? e.message : 'This file could not be opened as a photo.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); if (!disabled) pick(e.dataTransfer.files[0]); };
  const set = (p: Partial<PhotoState>) => onChange({ ...value, ...p });
  const shown = error || localError;

  return (
    <fieldset
      className={`grid min-w-0 gap-3 rounded-card border border-dashed p-4 transition-colors ${over ? 'border-blue bg-mist' : 'border-line'}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      aria-describedby={`${id}-ph-hint${shown ? ` ${id}-ph-e` : ''}${note ? ` ${id}-ph-n` : ''}`}
    >
      <legend className={`${LABEL} px-1`}>Photo</legend>
      <p id={`${id}-ph-hint`} className="-mt-1 text-sm text-body">
        {custom ? 'Drag a preview to choose what stays in view, and zoom in if needed. Both previews share one crop.' : 'Showing the built-in photo. Choose your own, or drop one here.'}
      </p>
      <div className="flex flex-wrap items-end gap-4">
        {def.frames.map((f) => (
          <CropFrame key={f.label} label={f.label} frame={f} src={src} nat={nat} value={value} onChange={set} active={!!custom && !disabled} alt={banner === 'welcome-popup' ? value.alt || def.alt : ''} />
        ))}
      </div>
      {custom && (
        <div className="grid max-w-md gap-1">
          <label htmlFor={`${id}-zoom`} className="flex justify-between text-sm font-medium text-ink">Zoom <output htmlFor={`${id}-zoom`} className="tabular-nums text-body">{value.zoom.toFixed(1)}×</output></label>
          <input id={`${id}-zoom`} type="range" min={1} max={3} step={0.05} value={value.zoom} disabled={disabled} onChange={(e) => set({ zoom: round(+e.target.value) })} className="h-11 w-full cursor-pointer accent-blue" />
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files?.[0])} />
        <button type="button" disabled={disabled || busy} onClick={() => input.current?.click()} className={`${BTN_SECONDARY} disabled:opacity-50`}>{busy ? 'Preparing photo…' : custom ? 'Replace photo' : 'Choose photo'}</button>
        {custom && (value.x !== 50 || value.y !== 50 || value.zoom !== 1) && (
          <button type="button" disabled={disabled} onClick={() => set({ x: 50, y: 50, zoom: 1 })} className={BTN_SECONDARY}>Reset crop</button>
        )}
        {custom && <button type="button" disabled={disabled} onClick={() => { setLocalError(''); setNote(''); set({ mode: 'default', blob: null }); }} className={BTN_SECONDARY}>Use built-in photo</button>}
      </div>
      <FieldError id={`${id}-ph-e`} text={shown} className="" />
      {note && <p id={`${id}-ph-n`} role="status" className="text-sm text-body">Note: {note}</p>}
      {custom && banner === 'welcome-popup' && (
        <div className="max-w-xl">
          <label htmlFor={`${id}-alt`} className={LABEL}>Photo description<Req /></label>
          <input id={`${id}-alt`} type="text" maxLength={200} required value={value.alt} placeholder="For example: Students repairing phones in the lab" disabled={disabled} onChange={(e) => set({ alt: e.target.value })}
            aria-invalid={altError ? true : undefined} aria-describedby={altError ? `${id}-alt-e` : undefined} className={INPUT} />
          <FieldError id={`${id}-alt-e`} text={altError} />
        </div>
      )}
    </fieldset>
  );
}

/** One preview in the real banner's shape (shown at 3/4 size). Drag or arrow keys move the photo; + and − zoom. */
function CropFrame({ label, frame, src, nat, value, onChange, active, alt }: {
  label: string; frame: Size; src: string; nat: Size | null; value: PhotoState; onChange: (p: Partial<PhotoState>) => void; active: boolean; alt: string;
}) {
  const el = useRef<HTMLDivElement>(null);

  // How far (px) the photo can slide inside the frame on each axis at the current zoom.
  // With object-fit: cover plus scale(zoom) around the focal point, the photo's left edge sits at
  // x% × (W − zoom × coverW), so one % of x moves it (zoom × coverW − W) / 100 px.
  const range = () => {
    const W = el.current?.clientWidth ?? 0, H = el.current?.clientHeight ?? 0;
    if (!nat || !W || !H) return { rx: 0, ry: 0 };
    const ar = nat.w / nat.h;
    return { rx: value.zoom * Math.max(W, H * ar) - W, ry: value.zoom * Math.max(H, W / ar) - H };
  };
  const move = (dx: number, dy: number, from: { x: number; y: number }) => {
    const { rx, ry } = range();
    onChange({ x: rx > 0.5 ? round(clamp(from.x - (dx / rx) * 100, 0, 100)) : from.x, y: ry > 0.5 ? round(clamp(from.y - (dy / ry) * 100, 0, 100)) : from.y });
  };

  const { dragging, begin, handlers } = useDrag(move);
  const down = (e: PointerEvent) => { if (active) begin(e, { x: value.x, y: value.y }); };
  const key = (e: KeyboardEvent) => {
    const k = cropKey(e);
    if (!k) return;
    const step = e.shiftKey ? 10 : 2;
    onChange({ x: clamp(value.x - k.dx * step, 0, 100), y: clamp(value.y - k.dy * step, 0, 100), zoom: round(clamp(value.zoom + k.dz, 1, 3)) });
  };

  return (
    <figure className="grid gap-1.5" style={{ width: `min(100%, ${frame.w * 0.75}px)` }}>
      <div
        ref={el}
        tabIndex={active ? 0 : -1}
        role={active ? 'slider' : undefined}
        aria-label={active ? `${label} preview. Arrow keys move the photo, plus and minus zoom.` : undefined}
        aria-valuemin={active ? 1 : undefined}
        aria-valuemax={active ? 3 : undefined}
        aria-valuenow={active ? value.zoom : undefined}
        aria-valuetext={active ? `${Math.round(value.x)}% across, ${Math.round(value.y)}% down, ${value.zoom.toFixed(1)}× zoom` : undefined}
        onPointerDown={down} {...handlers} onKeyDown={active ? key : undefined}
        className={`relative overflow-hidden rounded-btn bg-navy select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${active ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
        style={{ aspectRatio: `${frame.w} / ${frame.h}`, touchAction: active ? 'none' : undefined }}
      >
        <BannerImage src={src} alt={alt} x={value.mode === 'default' ? 50 : value.x} y={value.mode === 'default' ? 50 : value.y} zoom={value.mode === 'default' ? 1 : value.zoom} sizes="270px" />
        {/* Rule-of-thirds guide while dragging. */}
        <span aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${dragging ? 'opacity-100' : 'opacity-0'}`}
          style={{ backgroundImage: `${thirds('right')}, ${thirds('bottom')}` }} />
      </div>
      <figcaption className="text-xs text-body">{label}</figcaption>
    </figure>
  );
}
