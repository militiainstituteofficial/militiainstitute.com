'use client';
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

// Shared state for the site's floating pieces, so they coordinate through React instead of window events
// and inline styles on <html>:
// - intro:  ms the hero intro still needs once it has started (set by RevealObserver; Popup waits for it).
// - toastAsks: bumped when the welcome popup closes or is skipped; Toast shows itself on each bump.
// - lift:   px the floating WhatsApp button moves up so it clears the corner toast or a sticky bar.
type Overlays = {
  intro: number | null;
  setIntro: (ms: number) => void;
  /** Back to "hero intro not started, no toast asked"; RevealObserver calls it when a page unmounts. */
  resetIntro: () => void;
  toastAsks: number;
  askToast: () => void;
  lift: number;
  setLift: (who: string, px: number) => void;
};

const Ctx = createContext<Overlays | null>(null);

export function OverlaysProvider({ children }: { children: ReactNode }) {
  const [intro, setIntro] = useState<number | null>(null);
  const [toastAsks, setToastAsks] = useState(0);
  const [lifts, setLifts] = useState<Record<string, number>>({});
  const resetIntro = useCallback(() => { setIntro(null); setToastAsks(0); }, []);
  const askToast = useCallback(() => setToastAsks((n) => n + 1), []);
  const setLift = useCallback((who: string, px: number) => setLifts((l) => (l[who] === px ? l : { ...l, [who]: px })), []);
  const lift = Math.max(0, ...Object.values(lifts));
  const value = useMemo(() => ({ intro, setIntro, resetIntro, toastAsks, askToast, lift, setLift }), [intro, toastAsks, resetIntro, askToast, lift, setLift]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useOverlays() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOverlays must be used inside OverlaysProvider (app/layout.tsx).');
  return v;
}
