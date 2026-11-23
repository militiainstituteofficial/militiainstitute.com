import type { CSSProperties } from 'react';

// Small browser helpers shared by client components. Call only inside effects/handlers.
export const EVT = { intro: 'militia:intro', toast: 'militia:toast' };

/** Inline style that carries CSS custom properties, e.g. `{ '--i': 2 } as CSSVars`. */
export type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hasFinePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// Guarded storage: get when val is undefined, set otherwise. Returns null if storage is blocked.
export function store(kind: 'local' | 'session', key: string, val?: string): string | null | undefined {
  try {
    const s = kind === 'local' ? localStorage : sessionStorage;
    if (val === undefined) return s.getItem(key);
    s.setItem(key, val);
  } catch {
    return null;
  }
}

const focusables = (c: HTMLElement) =>
  [...c.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );

export function trapFocus(container: HTMLElement, e: Pick<KeyboardEvent, 'key' | 'shiftKey' | 'preventDefault'>) {
  if (e.key !== 'Tab') return;
  const f = focusables(container);
  if (!f.length) return;
  const first = f[0];
  const last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

// Make everything in <body> except `keep` inert (modal / mobile sheet).
export const setInert = (keep: Element | null, on: boolean) =>
  [...document.body.children].forEach((c) => {
    if (c !== keep && c instanceof HTMLElement && c.tagName !== 'SCRIPT') c.inert = on;
  });
