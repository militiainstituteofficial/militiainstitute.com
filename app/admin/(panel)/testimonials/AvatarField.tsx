'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { sileo } from 'sileo';
import FieldError from '@/app/admin/(panel)/_components/ui/FieldError';
import { canvasToWebp, clamp, cropKey, useDrag } from '@/app/admin/(panel)/_components/image';
import { BTN_SECONDARY, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { MAX_AVATAR_BYTES } from '@/app/admin/(panel)/_data/constants';

/** "keep" = the saved photo (or none), "remove" = back to the initial letter, "new" = `pick` will be cropped and uploaded. */
export type AvatarState = { mode: 'keep' | 'remove' | 'new'; saved: string | null; pick: Pick | null };
type Pick = { bmp: ImageBitmap; url: string; zoom: number; cx: number; cy: number };

const F = 208; // crop window, px
const OUT = 256; // saved photo, px square

/** Size of the photo inside the crop window: covers it at zoom 1. */
const shown = (p: Pick) => { const s = (F / Math.min(p.bmp.width, p.bmp.height)) * p.zoom; return { w: p.bmp.width * s, h: p.bmp.height * s }; };
/** Keeps the photo covering the window: the centre can only move as far as the overflow allows. */
const fit = (p: Pick): Pick => { const { w, h } = shown(p); return { ...p, cx: clamp(p.cx, -(w - F) / 2, (w - F) / 2), cy: clamp(p.cy, -(h - F) / 2, (h - F) / 2) }; };

/** Renders the chosen square to a 256px WebP, the same framing as the crop window. */
export async function renderAvatar(p: Pick): Promise<Blob> {
  const c = document.createElement('canvas');
  c.width = c.height = OUT;
  const k = OUT / F, { w, h } = shown(p);
  const g = c.getContext('2d')!;
  g.imageSmoothingQuality = 'high';
  g.drawImage(p.bmp, (F / 2 + p.cx - w / 2) * k, (F / 2 + p.cy - h / 2) * k, w * k, h * k);
  return canvasToWebp(c, [0.86, 0.7, 0.55], MAX_AVATAR_BYTES, 'This photo is too detailed to fit under 512 KB. Try a smaller one.');
}

export default function AvatarField({ id, name, value, onChange, disabled, error }: {
  id: string; name: string; value: AvatarState; onChange: (v: AvatarState) => void; disabled: boolean; error?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [local, setLocal] = useState('');
  const [note, setNote] = useState('');
  // `pick` finishes after an await: write through the latest value so edits made meanwhile survive.
  const latest = useRef(value);
  latest.current = value;
  const p = value.mode === 'new' ? value.pick : null;
  const current = value.mode === 'keep' ? value.saved : null;

  // Free the picked photo once it is replaced or the form closes.
  // Keyed on the URL: crop moves make a new pick object but keep the same photo.
  const url = value.pick?.url, bmp = value.pick?.bmp;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); bmp?.close(); }, [url, bmp]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setLocal('');
    setNote('');
    try {
      if (!file.type.startsWith('image/')) throw new Error();
      const bmp = await createImageBitmap(file);
      if (Math.min(bmp.width, bmp.height) < 128) setNote('This photo is small and may look blurry.');
      onChange({ ...latest.current, mode: 'new', pick: { bmp, url: URL.createObjectURL(file), zoom: 1, cx: 0, cy: 0 } });
    } catch {
      const msg = 'This file could not be opened as a photo. Use a JPG, PNG or WebP.';
      setLocal(msg);
      sileo.error({ title: msg });
    } finally {
      if (input.current) input.current.value = '';
    }
  }
  const set = (q: Partial<Pick>) => p && onChange({ ...value, pick: fit({ ...p, ...q }) });

  const { dragging, begin, handlers } = useDrag((dx, dy, from: { cx: number; cy: number }) => set({ cx: from.cx + dx, cy: from.cy + dy }));
  const down = (e: PointerEvent) => { if (p && !disabled) begin(e, { cx: p.cx, cy: p.cy }); };
  const key = (e: KeyboardEvent) => {
    const k = p && cropKey(e);
    if (!p || !k) return;
    const s = e.shiftKey ? 20 : 4;
    set({ cx: p.cx + k.dx * s, cy: p.cy + k.dy * s, zoom: clamp(p.zoom + k.dz, 1, 3) });
  };

  const size = p && shown(p);
  const describedBy = [error || local ? `${id}-av-e` : '', note ? `${id}-av-n` : ''].join(' ').trim() || undefined;
  const initial = name.trim()[0]?.toUpperCase() || '?';

  return (
    <fieldset aria-describedby={describedBy} className="min-w-0">
      <legend className={LABEL}>Profile photo <span className="font-normal text-body">(optional)</span></legend>
      <div className="flex flex-wrap items-center gap-5">
        {p && size ? (
          <div className="grid gap-3">
            <div
              tabIndex={disabled ? -1 : 0}
              role="slider"
              aria-label="Photo crop. Arrow keys move the photo, plus and minus zoom."
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={p.zoom}
              aria-valuetext={`${p.zoom.toFixed(1)}× zoom`}
              onPointerDown={down} {...handlers} onKeyDown={key}
              className={`relative overflow-hidden rounded-card bg-navy select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              style={{ width: F, height: F, touchAction: 'none' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview of an unsaved file */}
              <img src={p.url} alt="" draggable={false} className="pointer-events-none absolute max-w-none"
                style={{ width: size.w, height: size.h, left: F / 2 + p.cx - size.w / 2, top: F / 2 + p.cy - size.h / 2 }} />
              {/* The site shows the photo as a rounded square: dim the corners it cuts off. */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[22%] shadow-[0_0_0_999px_color-mix(in_srgb,var(--color-navy)_55%,transparent)] ring-2 ring-inset ring-white/70" />
            </div>
            <label className="grid gap-1 text-sm font-medium text-ink" style={{ width: F }}>
              <span className="flex justify-between">Zoom <span className="tabular-nums text-body">{p.zoom.toFixed(1)}×</span></span>
              <input type="range" min={1} max={3} step={0.05} value={p.zoom} disabled={disabled} onChange={(e) => set({ zoom: +e.target.value })} className="admin-range" style={{ '--pct': `${((p.zoom - 1) / 2) * 100}%` } as React.CSSProperties} />
            </label>
          </div>
        ) : (
          <span className="relative grid size-16 place-items-center overflow-hidden rounded-[10px] bg-mist text-2xl font-semibold text-blue">
            {current
              // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
              ? <img src={current} alt="" className="absolute inset-0 size-full object-cover" />
              : <span aria-hidden="true">{initial}</span>}
          </span>
        )}
        <div className="grid gap-2">
          {p && <p className="max-w-56 text-sm text-body">Drag to position the face, zoom to fit. The site shows the area inside the frame.</p>}
          {!p && !current && <p className="max-w-56 text-sm text-body">Without a photo, the first letter of the name is shown.</p>}
          <div className="flex flex-wrap gap-2">
            <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => pick(e.target.files?.[0])} />
            <button type="button" disabled={disabled} onClick={() => input.current?.click()} className={`${BTN_SECONDARY} disabled:opacity-50`}>{p || current ? 'Replace photo' : 'Choose photo'}</button>
            {(p || current) && (
              <button type="button" disabled={disabled} onClick={() => { setLocal(''); setNote(''); onChange({ ...value, mode: value.saved && p ? 'keep' : 'remove', pick: null }); }} className={BTN_SECONDARY}>
                {p && value.saved ? 'Keep current photo' : 'Remove photo'}
              </button>
            )}
          </div>
        </div>
      </div>
      <FieldError id={`${id}-av-e`} text={error || local} />
      {note && <p id={`${id}-av-n`} role="status" className="mt-1.5 text-sm text-body">Note: {note}</p>}
    </fieldset>
  );
}
