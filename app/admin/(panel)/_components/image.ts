// Client-only helpers shared by the banner photo and testimonial avatar croppers.
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { MAX_PHOTO_BYTES } from '@/app/admin/(panel)/_data/constants';

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const round = (v: number) => Math.round(v * 100) / 100;

const MAX_SIDE = 1600;

/** Encodes the canvas as WebP, lowering quality until it fits `maxBytes`. Messages start with "This" so callers can show them as-is. */
export async function canvasToWebp(c: HTMLCanvasElement, qualities: number[], maxBytes: number, tooBig: string): Promise<Blob> {
  for (const q of qualities) {
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/webp', q));
    if (!blob || blob.type !== 'image/webp') throw new Error('This browser cannot convert photos. Try Chrome, Edge or Firefox.');
    if (blob.size <= maxBytes) return blob;
  }
  throw new Error(tooBig);
}

/** Shrinks the photo to 1600px on its long side and re-encodes it as WebP under 2 MB (EXIF rotation applied). */
export async function toWebp(file: File): Promise<{ blob: Blob; size: { w: number; h: number } }> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s);
  c.height = Math.round(bmp.height * s);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  const blob = await canvasToWebp(c, [0.82, 0.7, 0.55], MAX_PHOTO_BYTES, 'This photo is too detailed to fit under 2 MB. Try a smaller one.');
  return { blob, size: { w: c.width, h: c.height } };
}

/** Arrow keys move (-1/0/1 per axis), + and - zoom by 0.1. Prevents default when it handles the key. */
const CROP_KEYS: Record<string, { dx: number; dy: number; dz: number }> = {
  ArrowLeft: { dx: -1, dy: 0, dz: 0 }, ArrowRight: { dx: 1, dy: 0, dz: 0 },
  ArrowUp: { dx: 0, dy: -1, dz: 0 }, ArrowDown: { dx: 0, dy: 1, dz: 0 },
  '+': { dx: 0, dy: 0, dz: 0.1 }, '=': { dx: 0, dy: 0, dz: 0.1 }, '-': { dx: 0, dy: 0, dz: -0.1 },
};
export function cropKey(e: KeyboardEvent) {
  const k = Object.hasOwn(CROP_KEYS, e.key) ? CROP_KEYS[e.key] : null;
  if (k) e.preventDefault();
  return k;
}

/** Pointer-capture drag: `begin` on pointerdown with the value to move from, spread `handlers` on the same element. */
export function useDrag<S>(onMove: (dx: number, dy: number, from: S) => void) {
  const start = useRef<{ px: number; py: number; from: S } | null>(null);
  const [dragging, setDragging] = useState(false);
  const end = () => { start.current = null; setDragging(false); };
  return {
    dragging,
    begin(e: PointerEvent, from: S) {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { px: e.clientX, py: e.clientY, from };
      setDragging(true);
    },
    handlers: {
      onPointerMove: (e: PointerEvent) => { const d = start.current; if (d) onMove(e.clientX - d.px, e.clientY - d.py, d.from); },
      onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end,
    },
  };
}
